export default function RouteLoading() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0A0B] px-6 text-[#F4F2EE]"
      role="status"
      aria-label="Loading route"
    >
      <div className="w-full max-w-[260px]">
        <div className="relative h-px w-full overflow-hidden bg-white/10">
          <div
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#C85A32] to-[#F4F2EE]"
            style={{
              animation: "routeSweep 1.15s cubic-bezier(0.16, 1, 0.3, 1) infinite",
            }}
          />
        </div>
      </div>
      <style>{`
        @keyframes routeSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(220%); }
        }
      `}</style>
    </div>
  );
}
