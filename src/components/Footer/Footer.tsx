export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-neon/10 bg-black px-4 py-10 md:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-lg tracking-[0.25em] text-neon glow-text">DARKNESS HACKING</p>
          <p className="mt-1 font-mono text-xs text-ash">Personal Portfolio – Januar</p>
          <a href="https://github.com/januarplus62/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-mono text-xs text-electric hover:underline">
            GitHub: https://github.com/januarplus62/
          </a>
        </div>
        <div className="font-mono text-xs text-ash md:text-right">
          <p>
            SYSTEM STATUS: <span className="text-neon">ONLINE</span>
          </p>
          <p className="mt-1 text-electric">DESIGNED IN DARKNESS.</p>
          <p className="mt-3">© {year} Januar. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
