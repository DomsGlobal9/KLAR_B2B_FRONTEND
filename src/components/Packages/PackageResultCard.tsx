import React from "react";
interface PackageResultCardProps {
    image: string;
    title: string;
    location: string; // e.g., "Included 3stars Hotels"
    duration: string; // e.g., "3N/4D"
    stayDetails: string; // e.g., "3N Port Blair"
    price: string; // e.g., "11791"
    perPerson?: boolean;
    onClick?: () => void;
}

const PackageResultCard = ({
    image,
    title,
    location,
    duration,
    stayDetails,
    price,
    perPerson = true,
    onClick
}: PackageResultCardProps) => {
    return (
        <div
            className="bg-white cursor-pointer hover:shadow-2xl transition-all duration-500 group flex flex-col overflow-hidden animate-slideUp"
            style={{
                width: '100%',
                maxWidth: '298px',
                height: '488px',
                borderRadius: '10px',
                padding: '10px',
                boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.08)',
                border: '1px solid #E5E7EB'
            }}
            onClick={onClick}
        >
            {/* Image Section */}
            <div className="relative h-[213px] w-full overflow-hidden rounded-[8px]">
                <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
            </div>

            {/* Content Section */}
            <div className="flex flex-col flex-grow p-[5px] mt-[15px] gap-[12px]">
                <div>
                    <h3 className="text-[#1A2B48] font-bold text-[18px] leading-tight mb-1 group-hover:text-[#0A4BB3] transition-colors">{title}</h3>
                    <p className="text-[#8995a1] text-[15px] font-medium">{location}</p>
                </div>

                {/* Tags */}
                <div className="flex items-center gap-[15px]">
                    <div className="bg-[#0b4a8e] text-white text-[13px] px-[12px] py-[6px] rounded-[5px] font-bold">
                        {duration}
                    </div>
                    <span className="text-[#1A2B48] text-[15px] font-medium opacity-80">
                        {stayDetails}
                    </span>
                </div>

                <div className="mt-auto mb-[5px]">
                    {/* Price Section */}
                    <div
                        className="bg-[#F2F6F9] rounded-[8px] px-[15px] py-[15px] flex flex-col justify-center gap-1 group-hover:bg-[#EBF1F6] transition-colors"
                    >
                        <p className="text-[#1A2B48] text-[14px] font-bold opacity-80">Starting Price</p>
                        <div className="flex items-baseline gap-[5px]">
                            <span className="text-[#0A4BB3] font-extrabold text-[24px]">INR {price}</span>
                            {perPerson && <span className="text-[#8995a1] text-[13px] font-medium">/ Per Person</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageResultCard;

