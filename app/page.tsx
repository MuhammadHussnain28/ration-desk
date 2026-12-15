import Link from "next/link";

export default function Home() {
  return (
    <main>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/families">Families</Link>
        <Link href="/stock">Stock</Link>
        <Link href="/distribute">Distribute</Link>
      </nav>

      <h1>Ration Desk</h1>
      <p>
        Welfare desk app for registering families, managing ration stock, handing out monthly
        ration, and viewing monthly reports.
      </p>

      <div className="card">
        <h2>Available Screens</h2>
        <ul>
          <li>
            <Link href="/families">Families</Link> — Register families and check eligibility
          </li>
          <li>
            <Link href="/stock">Stock</Link> — Add stock, view low-stock warnings, and check packages
          </li>
          <li>
            <Link href="/distribute">Distribute</Link> — Give monthly ration and generate slip numbers
          </li>
        </ul>
      </div>
    </main>
  );
}
