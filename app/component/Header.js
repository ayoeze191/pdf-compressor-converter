"use client";
import Link from "next/link";
import React from "react";
import { FaFilePdf } from "react-icons/fa6";

const Header = ({ activeTab, setActiveTab }) => {
  return (
    <div className="w-full max-w-7xl mx-auto py-4 px-4  md:px-10">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-4">
          <FaFilePdf size={50} color="#E53E3E" />
          <h1 className="text-3xl font-bold text-gray-800">PDF Tools</h1>
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-6 text-sm font-medium">
          <Link
            href="/"
            onClick={() => setActiveTab("convert")}
            className={`transition ${
              activeTab === "convert"
                ? "text-red-600 border-b-2 border-red-600"
                : "text-gray-500"
            }`}
          >
            Convert PDF
          </Link>

          <Link
            href="/compress"
            onClick={() => setActiveTab("compress")}
            className={`transition ${
              activeTab === "compress"
                ? "text-red-600 border-b-2 border-red-600"
                : "text-gray-500"
            }`}
          >
            Compress PDF
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Header;
