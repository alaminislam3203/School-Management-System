import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy) — শিখবো, জিতবো";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#0A1E3C",
          backgroundImage:
            "radial-gradient(circle at 25px 25px, rgba(200, 16, 46, 0.15) 2%, transparent 0%), radial-gradient(circle at 75px 75px, rgba(255, 255, 255, 0.05) 2%, transparent 0%)",
          backgroundSize: "100px 100px",
          padding: "60px 80px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Header Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "16px",
                backgroundColor: "#C8102E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontSize: "32px",
                fontWeight: "bold",
                boxShadow: "0 8px 24px rgba(200, 16, 46, 0.4)",
              }}
            >
              SN
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "36px",
                  fontWeight: 900,
                  color: "#ffffff",
                  letterSpacing: "-0.5px",
                }}
              >
                নীলফামারী ক্যাডেট একাডেমি
              </span>
              <span
                style={{
                  fontSize: "14px",
                  color: "#94A3B8",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "1.5px",
                }}
              >
                shikkhanova.com
              </span>
            </div>
          </div>

          {/* Slogan Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 24px",
              borderRadius: "999px",
              backgroundColor: "rgba(200, 16, 46, 0.2)",
              border: "1.5px solid rgba(200, 16, 46, 0.5)",
              color: "#FCA5A5",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            শিখবো, জিতবো
          </div>
        </div>

        {/* Center Main Message */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            {["শ্রেণি ৪-১২", "SSC & HSC", "মডেল টেস্ট", "পিডিএফ শিট", "ফলাফল"].map(
              (badge) => (
                <span
                  key={badge}
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    color: "#E2E8F0",
                    padding: "8px 18px",
                    borderRadius: "12px",
                    fontSize: "18px",
                    fontWeight: 700,
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                  }}
                >
                  {badge}
                </span>
              ),
            )}
          </div>

          <h1
            style={{
              fontSize: "52px",
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.25,
              margin: 0,
            }}
          >
            ডিজিটাল শিক্ষা, অনলাইন কুইজ ও অফলাইন কোচিং প্ল্যাটফর্ম
          </h1>

          <p
            style={{
              fontSize: "22px",
              color: "#CBD5E1",
              marginTop: "16px",
              fontWeight: 500,
            }}
          >
            আনন্দবাবুর পুল, নীলফামারী সদর | হেল্পলাইন: ০১৭১২৫৯২৫১৯
          </p>
        </div>

        {/* Bottom Features Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <span style={{ fontSize: "16px", color: "#94A3B8", fontWeight: 600 }}>
            প্রতিষ্ঠাতা ও পরিচালক: মোঃ রবিউল ইসলাম
          </span>
          <span style={{ fontSize: "16px", color: "#38BDF8", fontWeight: 700 }}>
            NCTB কারিকুলাম ও বোর্ড পরীক্ষা প্রস্তুতি
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
