import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{
        background: "#F0F4FF",
        backgroundImage: `
          radial-gradient(ellipse at 0% 0%, rgba(255, 92, 92, 0.12) 0%, transparent 50%),
          radial-gradient(ellipse at 100% 0%, rgba(0, 212, 255, 0.12) 0%, transparent 50%),
          radial-gradient(ellipse at 50% 100%, rgba(0, 229, 160, 0.08) 0%, transparent 50%)
        `,
      }}
    >
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div
          className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
          style={{
            background: "linear-gradient(135deg, #FF5C5C, #FF8C42)",
            boxShadow: "0 8px 32px rgba(255, 92, 92, 0.4)",
          }}
        >
          <svg width="30" height="30" viewBox="0 0 28 28" fill="none">
            <path
              d="M4 7C4 5.34 5.34 4 7 4H21C22.66 4 24 5.34 24 7V17C24 18.66 22.66 20 21 20H15L9 24V20H7C5.34 20 4 18.66 4 17V7Z"
              fill="white"
            />
            <circle cx="10" cy="13" r="1.5" fill="white" fillOpacity="0.6" />
            <circle cx="14" cy="13" r="1.5" fill="white" />
            <circle cx="18" cy="13" r="1.5" fill="white" fillOpacity="0.6" />
          </svg>
        </div>
        <h1
          className="text-3xl font-bold mb-1"
          style={{
            background: "linear-gradient(135deg, #FF5C5C 0%, #FF8C42 50%, #00D4FF 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Echo
        </h1>
        <p className="text-sm" style={{ color: "#5A6490" }}>
          Real-time messaging, beautifully crafted
        </p>
      </div>

      {/* Clerk Sign In */}
      <SignIn
        appearance={{
          layout: {
            socialButtonsPlacement: "top",
          },
          elements: {
            rootBox: "w-full max-w-md",
            card: "shadow-xl rounded-3xl border border-[#E2E8F8] bg-white",
            headerTitle: "text-[#0F1535] font-bold text-xl",
            headerSubtitle: "text-[#5A6490] text-sm",
            socialButtonsBlockButton:
              "bg-[#F7F9FF] border border-[#E2E8F8] text-[#0F1535] hover:bg-[#EEF2FF] rounded-xl h-11 font-medium transition-all",
            socialButtonsBlockButtonText: "text-[#0F1535] font-medium",
            dividerLine: "bg-[#E2E8F8]",
            dividerText: "text-[#9BA5C9] text-xs",
            formFieldLabel: "text-[#5A6490] text-sm font-medium",
            formFieldInput:
              "bg-[#F7F9FF] border border-[#E2E8F8] text-[#0F1535] placeholder:text-[#9BA5C9] rounded-xl h-11 focus:border-[#FF5C5C] focus:ring-2 focus:ring-[#FF5C5C]/20 transition-all",
            formButtonPrimary:
              "bg-gradient-to-r from-[#FF5C5C] to-[#FF8C42] hover:opacity-90 text-white font-semibold rounded-xl h-11 transition-all border-0",
            footerActionLink: "text-[#FF5C5C] hover:text-[#E04444] font-semibold",
            footerActionText: "text-[#5A6490]",
            identityPreviewText: "text-[#0F1535]",
            identityPreviewEditButtonIcon: "text-[#FF5C5C]",
            alertText: "text-[#FF5C5C] text-sm",
            formResendCodeLink: "text-[#FF5C5C]",
            otpCodeFieldInput:
              "border border-[#E2E8F8] rounded-xl text-[#0F1535] bg-[#F7F9FF] focus:border-[#FF5C5C]",
          },
        }}
      />

      <p className="text-center text-xs mt-6" style={{ color: "#9BA5C9" }}>
        By signing in you agree to our Terms &amp; Privacy Policy
      </p>
    </div>
  );
}