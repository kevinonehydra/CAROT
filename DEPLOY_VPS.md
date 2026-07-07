# Deploying this app to your Ubuntu 22.04 VPS

This guide deploys the app **separately** under `/opt/my-new-app`, running on
**port 4000** as a systemd service named **`my-new-app`**.

It runs **alongside** your other existing services and does **not** touch,
modify, depend on, stop, restart, or interfere with anything else on the VPS
(including the unrelated system already running on the machine).

The backend (database, auth, storage, functions) stays hosted on the managed cloud backend.
Only the **frontend** is served from your VPS. The Node server in this repo
serves the built static files and exposes a `/health` route.

---

## 0. What you need before starting

- SSH access to the VPS as `root`.
- The VPS public IP address.
- Node.js 20+ will be installed in Step 2 if it is missing.

---

## 1. SSH into the VPS

From your local machine:

```bash
ssh root@YOUR_VPS_IP
```

---

## 2. Install Node.js 20 + git (skip anything already installed)

```bash
apt-get update
apt-get install -y curl git
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
node -v
npm -v
```

---

## 3. Create the dedicated app directory

```bash
mkdir -p /opt/my-new-app
cd /opt/my-new-app
```

---

## 4. Upload or clone the project into /opt/my-new-app

**Option A — clone from your git repository:**

```bash
cd /opt/my-new-app
git clone YOUR_GIT_REPO_URL .
```

**Option B — upload from your local machine** (run this on your LOCAL machine,
not the VPS):

```bash
rsync -av --exclude node_modules --exclude dist ./ root@YOUR_VPS_IP:/opt/my-new-app/
```

---

## 5. Install dependencies

```bash
cd /opt/my-new-app
npm install
```

---

## 6. Create the .env file

```bash
cd /opt/my-new-app
cp .env.example .env
nano .env
```

Set the values, making sure these two lines are present:

```env
PORT=4000
HOST=0.0.0.0
```

Also fill in the `VITE_SUPABASE_*` values (build-time backend connection).
Save and exit nano with `Ctrl+O`, `Enter`, then `Ctrl+X`.

---

## 7. Build the app for production

```bash
cd /opt/my-new-app
npm run build
```

This creates the `dist/` folder that the server serves.

---

## 8. Start the app manually to test it

```bash
cd /opt/my-new-app
PORT=4000 HOST=0.0.0.0 npm start
```

You should see: `Server listening on http://0.0.0.0:4000`.
Leave it running for the next step (open a second SSH session), or press
`Ctrl+C` to stop after testing.

---

## 9. Test the /health route with curl

In another terminal (or after backgrounding the process):

```bash
curl http://127.0.0.1:4000/health
```

Expected response:

```json
{"status":"ok","uptime":1.23}
```

Stop the manual test with `Ctrl+C` before creating the service.

---

## 10. Create the systemd service

```bash
cat > /etc/systemd/system/my-new-app.service <<'EOF'
[Unit]
Description=my-new-app (frontend served on port 4000)
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/my-new-app
Environment=NODE_ENV=production
Environment=PORT=4000
Environment=HOST=0.0.0.0
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=5
StandardOutput=journal
StandardError=journal
SyslogIdentifier=my-new-app

[Install]
WantedBy=multi-user.target
EOF
```

---

## 11. Enable and start the service

```bash
systemctl daemon-reload
systemctl enable my-new-app
systemctl start my-new-app
```

---

## 12. Check service status

```bash
systemctl status my-new-app --no-pager
```

You should see `active (running)`.

---

## 13. View logs

```bash
# Live logs
journalctl -u my-new-app -f

# Last 100 lines
journalctl -u my-new-app -n 100 --no-pager
```

---

## 14. Restart the app safely

```bash
systemctl restart my-new-app
systemctl status my-new-app --no-pager
```

This only restarts `my-new-app` and affects no other service.

---

## 15. Confirm it is NOT interfering with other services

```bash
# Confirm this app only manages its own unit
systemctl status my-new-app --no-pager

# List all running services to confirm others are untouched
systemctl list-units --type=service --state=running --no-pager

# Confirm only our process is bound to port 4000
ss -ltnp | grep ':4000'
```

This app lives entirely inside `/opt/my-new-app` and its own systemd unit.
It never reads, writes, or controls any other directory or service.

---

## 16. Check which ports are already in use

```bash
ss -ltnp
```

If port 4000 is already taken, change `PORT` in both `/opt/my-new-app/.env`
and the `Environment=PORT=` line in the service file, then:

```bash
systemctl daemon-reload
systemctl restart my-new-app
```

---

## 17. (Later) Connect Nginx / a domain without disturbing other apps

Install Nginx only if it is not already present:

```bash
apt-get install -y nginx
```

Create a dedicated site config (a separate file — it will not affect any
existing Nginx site):

```bash
cat > /etc/nginx/sites-available/my-new-app <<'EOF'
server {
    listen 80;
    server_name your-domain.example.com;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

ln -s /etc/nginx/sites-available/my-new-app /etc/nginx/sites-enabled/my-new-app
nginx -t
systemctl reload nginx
```

Point your domain's DNS **A record** to the VPS public IP. Then add HTTPS
(only affects this site's config):

```bash
apt-get install -y certbot python3-certbot-nginx
certbot --nginx -d your-domain.example.com
```

---

## Quick reference

| Item            | Value                                   |
| --------------- | --------------------------------------- |
| App directory   | `/opt/my-new-app`                       |
| Port            | `4000`                                  |
| Bind host       | `0.0.0.0`                               |
| Service name    | `my-new-app`                            |
| Health check    | `curl http://127.0.0.1:4000/health`     |
| Logs            | `journalctl -u my-new-app -f`           |
| Restart         | `systemctl restart my-new-app`          |
