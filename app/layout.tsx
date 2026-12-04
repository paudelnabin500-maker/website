import "./globals.css";
import Link from "next/link";
const name = process.env.NEXT_PUBLIC_SERVER_NAME || "MC Store";
export const metadata = { title: `${name} Store`, description: `Official store for ${name}` };
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <header className="top"><div className="wrap">
        <Link href="/" style={{ color: "inherit", textDecoration: "none", fontWeight: 700, fontSize: "1.2rem" }}>{name} Store</Link>
      </div></header>
      <main className="wrap">{children}</main>
    </body></html>
  );
}
