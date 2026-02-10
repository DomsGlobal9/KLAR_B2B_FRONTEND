/**
 * NAVBAR COLOR CONFIGURATIONS
 * 
 * This file demonstrates different color schemes you can use for the MainNavbar component.
 * Simply pass the bgColor and textColor props to customize the navbar appearance.
 */

// =============================================================================
// HOW TO USE
// =============================================================================

// Default (White navbar):
// <MainNavbar />

// Custom colors:
// <MainNavbar bgColor="bg-[#1E293B]" textColor="text-gray-200" />

// =============================================================================
// PRESET COLOR SCHEMES
// =============================================================================

export const navbarColorSchemes = {
    // Current Default - Clean White
    default: {
        bgColor: "bg-white/90",
        textColor: "text-gray-600"
    },

    // Dark Professional
    darkProfessional: {
        bgColor: "bg-[#1E293B]",  // Dark blue-gray
        textColor: "text-gray-200"
    },

    // Pure Black
    pureBlack: {
        bgColor: "bg-black/95",
        textColor: "text-gray-300"
    },

    // Klar Red Theme (matching your brand color from wallet)
    klarRed: {
        bgColor: "bg-gradient-to-r from-[#FF5A5F] to-[#FF4046]",
        textColor: "text-white"
    },

    // Deep Navy
    deepNavy: {
        bgColor: "bg-[#0F172A]",  // Very dark navy
        textColor: "text-gray-300"
    },

    // Slate Gray
    slateGray: {
        bgColor: "bg-[#334155]",
        textColor: "text-gray-100"
    },

    // Transparent Glass (modern look)
    transparentGlass: {
        bgColor: "bg-white/70",
        textColor: "text-gray-700"
    },

    // Dark Glass
    darkGlass: {
        bgColor: "bg-black/80",
        textColor: "text-white"
    },

    // Blue Professional
    blueProfessional: {
        bgColor: "bg-[#1E40AF]",  // Professional blue
        textColor: "text-blue-100"
    },

    // Teal Modern
    tealModern: {
        bgColor: "bg-[#0D9488]",  // Teal
        textColor: "text-teal-50"
    },

    // Warm Gray
    warmGray: {
        bgColor: "bg-[#57534E]",  // Warm gray
        textColor: "text-gray-100"
    }
};

// =============================================================================
// USAGE EXAMPLES
// =============================================================================

/*

// Example 1: Using default (no props needed)
import MainNavbar from '../../components/layout/Navbar/MainNavbar';

<MainNavbar />


// Example 2: Using a preset color scheme
import MainNavbar from '../../components/layout/Navbar/MainNavbar';
import { navbarColorSchemes } from './navbar-colors';

<MainNavbar 
    bgColor={navbarColorSchemes.darkProfessional.bgColor}
    textColor={navbarColorSchemes.darkProfessional.textColor}
/>


// Example 3: Using custom colors directly
import MainNavbar from '../../components/layout/Navbar/MainNavbar';

<MainNavbar 
    bgColor="bg-[#1E293B]"
    textColor="text-gray-200"
/>


// Example 4: Different colors for different pages
// In WalletPage.tsx:
<MainNavbar 
    bgColor="bg-black/95"
    textColor="text-white"
/>

// In another page:
<MainNavbar 
    bgColor="bg-white/90"
    textColor="text-gray-600"
/>

*/
