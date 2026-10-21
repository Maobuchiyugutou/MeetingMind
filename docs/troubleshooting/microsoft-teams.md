# Microsoft Teams troubleshooting

This page covers the most common Microsoft Graph problems when reading Teams data in MeetingMind.

## First, check the basics

```bash
# Is MeetingMind holding a token?
curl http://localhost:8000/api/auth/microsoft/status

# Can MeetingMind reach the API?
curl http://localhost:8000/api/teams/messages?max_results=5
```

If the status endpoint returns `"authenticated": false`, complete [Microsoft authentication](../setup/microsoft-auth.md) first.

## Symptom: email works, Teams returns 403

A valid token can read `/me` but still lack Teams scopes. Adding a permission in Azure or Graph Explorer is not enough — you must also **consent** to it, then obtain a **new token**.

Required delegated permissions:

- `Chat.Read` or `Chat.ReadWrite`
- `ChannelMessage.Read.All`
- `Team.ReadBasic.All`

Steps:

1. Open [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer) and sign in.
2. Click **Modify permissions**.
3. Confirm each Teams permission shows as consented, not merely selected.
4. If needed, select the permissions and click **Consent**.
5. Make a request such as `GET https://graph.microsoft.com/v1.0/me/chats`.
6. Copy the **new** access token.
7. Set it in MeetingMind:

   ```bash
   curl -X POST http://localhost:8000/api/auth/microsoft/token \
     -H "Content-Type: application/json" \
     -d "{\"access_token\": \"YOUR_NEW_TOKEN\"}"
   ```

Old tokens do not gain new permissions. Always fetch a fresh token after consenting.

## Symptom: admin consent required

Some permissions, especially `ChannelMessage.Read.All`, require a tenant administrator for work or school accounts.

Options:

- Ask your administrator to grant admin consent in **Azure → App registrations → API permissions**.
- Use a personal Microsoft account for local testing, if it has Teams access.
- Test email only until consent is granted.

## Symptom: token expires repeatedly

Graph Explorer tokens last about one hour by design. For longer sessions, configure an Azure app registration. MeetingMind stores the refresh token and renews the access token when possible.

## Symptom: demo data appears instead of real messages

MeetingMind falls back to bundled demo data when Graph is unavailable. Check the backend logs for the underlying error. Common causes:

- No token stored
- Expired token
- Missing scope
- Wrong tenant
- Network or proxy failure

## Symptom: login redirect fails

- The Azure redirect URI must match `MICROSOFT_REDIRECT_URI` exactly.
- For local development it should be `http://localhost:8000/api/auth/microsoft/callback`.
- Confirm `FRONTEND_URL` points at the running frontend.
- Clear stale cookies or tokens and try again.

## Symptom: `InvalidAuthenticationToken`

- Copy the entire token; they are often 1,000–2,000 characters long.
- Do not URL-encode the token.
- Remove accidental spaces or line breaks.
- Graph Explorer tokens begin with `eyJ` (JWT) or are opaque OAuth tokens; both are valid if fresh and scoped correctly.

## Verifying a token directly

You can test a token without MeetingMind. Send it to Graph from a shell:

```bash
curl https://graph.microsoft.com/v1.0/me \
  -H "Authorization: Bearer YOUR_TOKEN"

curl https://graph.microsoft.com/v1.0/me/chats \
  -H "Authorization: Bearer YOUR_TOKEN"
```

If the second call fails in Graph but works in MeetingMind, the app is probably using a stale cached token. Sign out and set the token again.

## Related documentation

- [Microsoft authentication setup](../setup/microsoft-auth.md)
- [Microsoft Graph permissions reference](https://learn.microsoft.com/graph/permissions-reference)
- [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)
