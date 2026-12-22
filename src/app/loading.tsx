export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-eco-mist flex flex-col">
      <div className="h-20 bg-[#04331d] border-b border-white/10" />
      <div className="nw-container py-12 space-y-6 animate-pulse flex-1">
        <div className="h-10 w-64 rounded-xs bg-white border border-[#dce8e0]" />
        <div className="h-5 w-96 max-w-full rounded-xs bg-white/80 border border-[#dce8e0]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-[3px] bg-white border border-[#dce8e0]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
