interface GreetingHeaderProps {
  headline: string
  contextLine: string | null
}

export default function GreetingHeader({ headline, contextLine }: GreetingHeaderProps) {
  return (
    <div className="animate-harchiq-rise mb-6 px-2 text-center sm:mb-7">
      <h1 className="text-[24px] leading-tight font-normal tracking-[-0.02em] text-[#0D0D0D] sm:text-[28px] md:text-[32px]">
        {headline}
      </h1>
      {contextLine && (
        <p className="mx-auto mt-2 max-w-[540px] text-[13.5px] leading-relaxed text-[#6E6E6E] sm:text-[14.5px]">
          {contextLine}
        </p>
      )}
    </div>
  )
}
