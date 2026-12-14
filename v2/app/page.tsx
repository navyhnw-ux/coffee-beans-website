export default function Page() {
  return (
    <main className="index">
      <small>THREE BROTHERS COFFEE ROASTERS　/　V2</small>
      <h1>One bean, one journey.</h1>
      {["The Studio", "The Roast Lab", "The Collection"].map((n, i) => (
        <a key={n} href={"/" + "abc"[i] + "/"}>
          0{i + 1}　{n} ↗
        </a>
      ))}
    </main>
  );
}
