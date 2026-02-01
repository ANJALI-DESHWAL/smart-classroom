import "../styles/globals.css";

export const metadata = {
  title: "Smart Classroom Scheduler",
  description: "",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

