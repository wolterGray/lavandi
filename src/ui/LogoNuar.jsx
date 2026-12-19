import SiteImage from "./SiteImage";

function LogoNuar({ className = "", gold = true }) {
  return (
    <div className={`mb-2 sm:mb-4 justify-center max-w-[90px] sm:max-w-20 md:max-w-30 lg:max-w-32 ${className}`}>
      <SiteImage
        src="/logo-nuarr.png"
        alt="NUARR — studio masażu premium"
        wrapperClassName="max-w-full !bg-transparent"
        className={`max-w-full h-auto bg-transparent ${gold ? "logo-gold" : ""}`}
        showSkeleton={false}
        loading="eager"
        fetchPriority="high"
      />
    </div>
  );
}

export default LogoNuar;
