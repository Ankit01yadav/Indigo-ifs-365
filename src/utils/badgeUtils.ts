export const getBadgeClasses = (status: string): string => {
  const base = "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border transition-all duration-300 hover:scale-105";
  switch (status) {
    case "Completed":
    case "Scheduled":
    case "Pass":
    case "On Time":
      return `${base} bg-emerald-50 text-emerald-700 border-emerald-200`;
    case "Delayed":
    case "Standby":
    case "Needs Improvement":
      return `${base} bg-amber-50 text-amber-700 border-amber-200`;
    case "Cancelled":
    case "Fail":
      return `${base} bg-red-50 text-red-700 border-red-200`;
    case "Off-duty":
      return `${base} bg-gray-50 text-gray-700 border-gray-200`;
    case "Training":
    case "Early":
      return `${base} bg-blue-50 text-blue-700 border-blue-200`;
    default:
      return `${base} bg-gray-50 text-gray-700 border-gray-200`;
  }
};

export const getTierColor = (tier: string): string => {
  switch (tier) {
    case "Diamond":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Platinum":
      return "bg-gray-50 text-gray-700 border-gray-300";
    case "Gold":
      return "bg-yellow-50 text-yellow-700 border-yellow-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
};
