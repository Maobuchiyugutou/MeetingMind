# Microsoft authentication

MeetingMind can read Outlook email and Microsoft Teams messages through Microsoft Graph. There are two ways to authenticate:

1. **Azure app registration** — recommended for regular use and production. Supports refresh tokens.
2. **Graph Explorer token** — quickest way to try the integration locally. Expires after about one hour.

## Option 1: Azure app registration (recommended)

### Create the app

1. Open the [Azure portal](https://portal.azure.com).
2. Go to **Microsoft Entra ID → App registrations → New registration**.
3. Choose a name, for example `MeetingMind`.
4. Under **Supported account types**, choose the option that matches your account (single tenant, multi-tenant, or personal Microsoft accounts).
5. Add a **Web** redirect URI:

   ```text
   http://localhost:8000/api/auth/microsoft/callback
   ```

6. After creation, copy the **Application (client) ID** and **Directory (tenant) ID**.

### Add API permissions

Under **API permissions → Add a permission → Microsoft Graph → Delegated permissions**, add:

- `User.Read`
- `Mail.Read`
- `Mail.ReadWrite`
- `Chat.Read`
- `Chat.ReadWrite`
- `ChannelMessage.Read.All`
- `Team.ReadBasic.All`

`ChannelMessage.Read.All` often requires admin consent for work or school accounts.

### Create a client secret

1. Go to **Certificates & secrets → New client secret**.
2. Copy the secret value immediately; it is shown only once.
3. Add the values to `backend/.env`:

   ```env
   MICROSOFT_CLIENT_ID=your_client_id
   MICROSOFT_CLIENT_SECRET=your_client_secret
   MICROSOFT_TENANT_ID=your_tenant_id
   MICROSOFT_REDIRECT_URI=http://localhost:8000/api/auth/microsoft/callback
   FRONTEND_URL=http://localhost:3000
   ```

### Sign in

1. Start the backend and frontend.
2. Use the **Login with Microsoft** button in the app.
3. Complete the consent screen.
4. Confirm the status endpoint:

   ```bash
   curl http://localhost:8000/api/auth/microsoft/status
   ```

   A working session returns `"authenticated": true`.

## Option 2: Graph Explorer token (local testing)

Use this when you do not want to register an app.

1. Open [Microsoft Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer).
2. Sign in with the Microsoft account whose mail and Teams data you want to read.
3. Click **Modify permissions** and consent to:
   - `User.Read`
   - `Mail.Read`, `Mail.ReadWrite`
   - `Chat.Read`, `Chat.ReadWrite`
   - `ChannelMessage.Read.All`
   - `Team.ReadBasic.All`
4. Make a request such as `GET https://graph.microsoft.com/v1.0/me` to generate a fresh token.
5. Copy the access token from the **Access token** tab.
6. Send it to MeetingMind:

   ```bash
   curl -X POST http://localhost:8000/api/auth/microsoft/token \
     -H "Content-Type: application/json" \
     -d "{\"access_token\": \"YOUR_TOKEN\"}"
   ```

   You can also paste the token in the app when prompted.

The token is stored locally in the SQLite database. It is not sent anywhere except Microsoft Graph.

## Required scopes

| Scope | Used for |
| --- | --- |
| `User.Read` | Reading the signed-in profile |
| `Mail.Read`, `Mail.ReadWrite` | Reading and drafting email |
| `Chat.Read`, `Chat.ReadWrite` | Reading and replying to Teams chats |
| `ChannelMessage.Read.All` | Reading Teams channel messages |
| `Team.ReadBasic.All` | Listing joined teams |

## Token lifetime

- Azure app tokens refresh automatically while a valid refresh token exists.
- Graph Explorer tokens expire after about 60 minutes.
- When a Graph Explorer token expires, generate a new one and set it again, or sign in through the Azure app.

## Troubleshooting

- **`401 Unauthorized`** — the token is expired or malformed. Get a fresh token.
- **`403 Forbidden`** — the token is valid but lacks a scope or admin consent. See [Microsoft Teams troubleshooting](../troubleshooting/microsoft-teams.md).
- **Login redirects to an error page** — confirm the redirect URI matches Azure exactly, including scheme, port, and path.
- **Email works but Teams does not** — Teams scopes are usually the missing piece. Consent to them and request a new token.

## Security

- Never commit `.env` files or access tokens.
- Treat tokens like passwords.
- Use HTTPS and a production redirect URI when deploying.
- Revoke unused client secrets in Azure.
