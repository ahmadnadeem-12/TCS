
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import Loader from "./components/common/Loader";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  const [booting, setBooting] = useState(true);
  const location = useLocation();

  // Preloader time = 1 second (as you asked)
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 1000);
    return () => clearTimeout(t);
  }, []);

  if (booting) return <Loader />;

  return (
    <div className="layout">
      <Navbar />
      <main className="main">
        {/* Animated route transitions (right-side content) */}
        <div className="routeWrap">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 18, filter: "blur(2px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -18, filter: "blur(2px)" }}
            transition={{ duration: 0.25 }}
          >
            <AppRoutes />
          </motion.div>
        </AnimatePresence>
      </div>
        <Footer />
      </main>
    </div>
  );
}
