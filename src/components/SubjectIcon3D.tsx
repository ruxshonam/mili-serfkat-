import React from 'react';

interface SubjectIcon3DProps {
  subjectId: string;
  size?: number;
  className?: string;
}

export const SubjectIcon3D: React.FC<SubjectIcon3DProps> = ({
  subjectId,
  size = 48,
  className = '',
}) => {
  const renderGlyph = () => {
    switch (subjectId) {
      case 'matematika':
        return (
          <>
            <path d="M24 10L38 18V34L24 42L10 34V18L24 10Z" fill="#1D4ED8" />
            <path d="M24 10L38 18L24 26L10 18L24 10Z" fill="#60A5FA" />
            <path d="M24 26L38 18V34L24 42V26Z" fill="#0B1F3A" />
            <text x="17" y="31" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="Outfit">π</text>
          </>
        );
      case 'ona-tili':
        return (
          <>
            <path d="M12 14L24 18V38L12 34V14Z" fill="#1D4ED8" />
            <path d="M36 14L24 18V38L36 34V14Z" fill="#0B1F3A" />
            <path d="M14 11L24 15L34 11L24 8L14 11Z" fill="#93C5FD" />
            <path d="M16 22L21 24M16 27L21 29" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'adabiyot':
        return (
          <>
            <rect x="12" y="11" width="24" height="26" rx="4" fill="#0B1F3A" />
            <rect x="15" y="14" width="18" height="20" rx="2" fill="#1D4ED8" />
            <path d="M29 13L34 18L23 29L18 30L19 25L29 13Z" fill="#93C5FD" />
          </>
        );
      case 'ingliz-tili':
        return (
          <>
            <rect x="10" y="13" width="28" height="22" rx="5" fill="#1D4ED8" />
            <path d="M16 35L21 41L24 35" fill="#0B1F3A" />
            <text x="16" y="28" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Outfit">En</text>
          </>
        );
      case 'rus-tili':
        return (
          <>
            <rect x="10" y="13" width="28" height="22" rx="5" fill="#0284C7" />
            <path d="M16 35L21 41L24 35" fill="#0B1F3A" />
            <text x="16" y="28" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Outfit">Ru</text>
          </>
        );
      case 'tarix':
        return (
          <>
            <path d="M12 18L24 11L36 18H12Z" fill="#60A5FA" />
            <rect x="14" y="19" width="4" height="15" fill="#1D4ED8" />
            <rect x="22" y="19" width="4" height="15" fill="#0B1F3A" />
            <rect x="30" y="19" width="4" height="15" fill="#1D4ED8" />
            <rect x="11" y="34" width="26" height="4" rx="1" fill="#0B1F3A" />
          </>
        );
      case 'ozbekiston-tarixi':
        return (
          <>
            <path d="M24 10C18 15 15 21 15 27V38H33V27C33 21 30 15 24 10Z" fill="#0284C7" />
            <path d="M24 10C28 15 33 21 33 27V38H24V10Z" fill="#0B1F3A" />
            <path d="M20 38V28C20 25.5 22 23 24 23C26 23 28 25.5 28 28V38H20Z" fill="#E0F2FE" />
          </>
        );
      case 'biologiya':
        return (
          <>
            <path d="M17 12C29 16 19 32 31 36" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M31 12C19 16 29 32 17 36" stroke="#0B1F3A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <line x1="18" y1="18" x2="30" y2="18" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="18" y1="30" x2="30" y2="30" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'kimyo':
        return (
          <>
            <path d="M20 11H28V18L36 33C37 35 35.5 38 33 38H15C12.5 38 11 35 12 33L20 18V11Z" fill="#1D4ED8" />
            <path d="M14 29H34L36 33C37 35 35.5 38 33 38H15C12.5 38 11 35 12 33L14 29Z" fill="#60A5FA" />
            <rect x="18" y="9" width="12" height="3" rx="1.5" fill="#0B1F3A" />
          </>
        );
      case 'fizika':
        return (
          <>
            <ellipse cx="24" cy="24" rx="14" ry="6" transform="rotate(30 24 24)" stroke="#1D4ED8" strokeWidth="2.5" fill="none" />
            <ellipse cx="24" cy="24" rx="14" ry="6" transform="rotate(-30 24 24)" stroke="#0B1F3A" strokeWidth="2.5" fill="none" />
            <circle cx="24" cy="24" r="4.5" fill="#0284C7" />
          </>
        );
      case 'geografiya':
        return (
          <>
            <circle cx="24" cy="24" r="13" fill="#0284C7" />
            <path d="M24 11C31.2 11 37 16.8 37 24C37 31.2 31.2 37 24 37V11Z" fill="#0B1F3A" opacity="0.35" />
            <ellipse cx="24" cy="24" rx="6" ry="13" stroke="#E0F2FE" strokeWidth="1.8" fill="none" />
            <line x1="11" y1="24" x2="37" y2="24" stroke="#E0F2FE" strokeWidth="1.8" />
          </>
        );
      case 'informatika':
        return (
          <>
            <rect x="10" y="13" width="28" height="19" rx="3" fill="#0B1F3A" />
            <rect x="13" y="16" width="22" height="13" rx="1.5" fill="#1D4ED8" />
            <path d="M18 22.5L21 20L18 17.5M23 24H28" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="18" y="34" width="12" height="3" rx="1.5" fill="#60A5FA" />
          </>
        );
      case 'huquq':
        return (
          <>
            <rect x="22.5" y="11" width="3" height="24" fill="#0B1F3A" />
            <rect x="15" y="35" width="18" height="3.5" rx="1.5" fill="#1D4ED8" />
            <line x1="12" y1="16" x2="36" y2="16" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
            <path d="M12 16L9 25H15L12 16ZM36 16L33 25H39L36 16Z" fill="#60A5FA" />
          </>
        );
      default:
        return (
          <>
            <path d="M24 10L38 18V32L24 40L10 32V18L24 10Z" fill="#1D4ED8" />
            <path d="M24 10L38 18L24 26L10 18L24 10Z" fill="#60A5FA" />
            <path d="M24 26L38 18V32L24 40V26Z" fill="#0B1F3A" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#EFF6FF" />
      <rect x="0.5" y="0.5" width="47" height="47" rx="11.5" stroke="#DBEAFE" />
      {renderGlyph()}
    </svg>
  );
};
