import React from "react";

interface RoleCardProps {
  role: "Leadership"|"Admin" | "Crew" |"Flightops";
  onSelect: (role: "Leadership"|"Admin" | "Crew"| "Flightops") => void;
}

const RoleCard = ({ role, onSelect }: RoleCardProps) => {
  const roleDescriptions: Record<string, string> = {
    "Leadership":"All Data analytics access to Leadership role",
    "Admin": "Manage all Operations, users, and system settings.",
    "Flightops": "Manage the Flight Operations Related to Flight Schedule",
    "Crew": "Perform flight duties and ensure passenger safeties.",
  };

  return (
    <div
      onClick={() => onSelect(role)}
      className="cursor-pointer bg-white rounded-xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition duration-300 p-6 text-center border border-indigo-200"
    >
      <h2 className="text-xl font-bold text-[#000099] mb-2">{role}</h2>
      <p className="text-sm text-gray-600 mb-4">{roleDescriptions[role]}</p>
      <button className="bg-[#000099] text-white px-4 py-2 rounded-full hover:bg-indigo-700 transition">
        Select
      </button>
    </div>
  );
};

export default RoleCard;

