import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #ef4d93, #a855f7)",
          borderRadius: 100,
          fontSize: 290,
        }}
      >
        ✨
      </div>
    ),
    { width: 512, height: 512 }
  );
}
