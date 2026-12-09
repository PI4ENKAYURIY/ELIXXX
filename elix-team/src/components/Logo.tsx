export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/icons/logo.svg" className="h-8 w-8" alt="" />
      <div className="leading-none">
        <div className="text-[15px] font-bold tracking-wide text-white">ELIX TEAM</div>
        <div className="mt-1 text-[11px] text-violet-400">CS2 Team Hub</div>
      </div>
    </div>
  );
}
