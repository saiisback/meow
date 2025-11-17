import { WalletProvider } from "@/contexts/WalletContext";
import "./globals.css";

export const metadata = {
  title: "DotMeow - Co-Parent Game",
  description: "Co-parent your virtual pet on Moonbeam",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
