import { Suspense } from "react";
import Navbar from "./Navbar";

const NavbarWrapper = () => {
  return (
    <Suspense fallback={<div className="h-9 shrink-0 bg-[#1e1e1e]" />}>
      <Navbar />
    </Suspense>
  );
};

export default NavbarWrapper;
