import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { NextResponse } from "next/server";

// Récupère 100 emails (IDs uniquement)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accessToken = session.user.accessToken;

    const gmailRes = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages?" +
        new URLSearchParams({
          maxResults: "100",
          fields: "messages(id),nextPageToken",
        }),
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    // Gestion des erreurs 401 (token expiré ou non valide)
    if (gmailRes.status === 401) {
      console.error("Access token invalid or expired.");
      return NextResponse.json(
        { error: "Unauthorized - Invalid access token" },
        { status: 401 }
      );
    }

    if (!gmailRes.ok) {
      const err = await gmailRes.json();
      console.error("Gmail API error:", err);
      return NextResponse.json(err, { status: gmailRes.status });
    }

    const gmailData = await gmailRes.json();
    return NextResponse.json(gmailData);
  } catch (error) {
    console.error("Server error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
