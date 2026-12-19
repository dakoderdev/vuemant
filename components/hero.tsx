import { FlutedGlassCanvas } from "@/components/fluted-glass/fluted-glass-canvas";

export function Hero() {
  return (
    <section className="relative isolate flex h-svh items-center justify-center overflow-hidden bg-[#e0780f]">
      <FlutedGlassCanvas />
      <h1 className="text-6xl pl-1 absolute left-6 md:left-1/2 leading-none tracking-tighter text-off-black">
        Vuement
      </h1>
      <div className="text-lg leading-tight text-off-black absolute inset-x-6 bottom-8 grid grid-cols-[auto_auto] justify-between items-end gap-4 pl-1 md:grid-cols-2 md:gap-8 md:left-1/2 md:right-auto md:w-[45%] lg:w-1/3">
        <p className="">Luxury lighting<br />that tells a story.</p>
        <p className="pl-1">Made in<br /><strong className="font-medium">Switzerland</strong>.</p>
      </div>
    </section>
  );
}
