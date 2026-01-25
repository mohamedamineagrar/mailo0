import { google } from "googleapis";

export function getAuthClientFromTokens({ accessToken, refreshToken, clientId, clientSecret }) {
  const oAuth2Client = new google.auth.OAuth2(clientId, clientSecret);
  
  oAuth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  // Optionnel : rafraîchir automatiquement l’accessToken si expiré (sinon gérer ça côté client/session)
  // oAuth2Client.on("tokens", (tokens) => {
  //   if (tokens.refresh_token) {
  //     console.log("Nouveau refresh token", tokens.refresh_token);
  //   }
  //   console.log("Nouveau access token", tokens.access_token);
  // });

  return oAuth2Client;
}
