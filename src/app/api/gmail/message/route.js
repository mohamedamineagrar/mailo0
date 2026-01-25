import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const messageId = searchParams.get("id");

    if (!messageId) {
      return NextResponse.json(
        { error: "Missing message ID" },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accessToken = session.user.accessToken;

    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?` +
        new URLSearchParams({
          format: "metadata",
          metadataHeaders: "Subject",
          fields: "id,snippet,payload(headers)",
        }),
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (res.status === 401) {
      console.error("Access token expired or invalid");
      return NextResponse.json(
        { error: "Unauthorized - Invalid access token" },
        { status: 401 }
      );
    }

    if (!res.ok) {
      const errorData = await res.json();
      console.error("Gmail API error:", errorData);
      return NextResponse.json(errorData, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Erreur interne API Gmail message:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
