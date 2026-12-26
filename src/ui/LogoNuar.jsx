import SiteImage from "./SiteImage";

function LogoNuar({ className = "" }) {
  return (
    <div className={`mb-2 flex aspect-[3/1] items-center justify-center overflow-hidden sm:mb-4 max-w-[90px] sm:max-w-20 md:max-w-30 lg:max-w-32 ${className}`}>
      <SiteImage
        src="/logo-nuarr-studio.png"
        alt="NUARR — studio masażu premium"
        wrapperClassName="h-full max-w-full !bg-transparent"
        className="h-full w-full object-contain bg-transparent"
        showSkeleton={false}
        loading="eager"
        fetchPriority="high"
      />
    </div>
  );
}

export default LogoNuar;
