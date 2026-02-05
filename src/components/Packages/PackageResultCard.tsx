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
            className="bg-white cursor-pointer hover:shadow-lg transition-all duration-300 group flex flex-col"
            style={{
                width: '100%',
                maxWidth: '297.66px',
                height: '392.72px',
                borderRadius: '7.5px',
                padding: '9.38px',
                boxShadow: '0px 0px 8px 0px #00000040',
                gap: '9.38px'
            }}
        >
            {/* Image Section */}
            <div className="relative h-[190px] w-full overflow-hidden rounded-[7.5px]">
                <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>

            {/* Content Section */}
            <div className="flex flex-col flex-grow gap-[9.38px]">
                <div>
                    <h3 className="text-[#1A2B48] font-bold text-[16px] leading-tight mb-1">{title}</h3>
                    <p className="text-[#8995a1] text-[13px]">{location}</p>
                </div>

                {/* Tags */}
                <div className="flex items-center gap-3">
                    <span className="bg-[#0b4a8e] text-white text-[11px] px-3 py-1.5 rounded-[5px] font-bold">
                        {duration}
                    </span>
                    <span className="text-[#1A2B48] text-[13px] font-medium">
                        {stayDetails}
                    </span>
                </div>

                <div className="mt-auto">
                    {/* Price Section as a Button-like trigger */}
                    <div
                        className="bg-[#f2f6f9] rounded-[7.5px] px-4 py-3 hover:bg-[#e1e9f0] transition-colors cursor-pointer"
                        onClick={(e) => {
                            e.stopPropagation();
                            onClick?.();
                        }}
                    >
                        <p className="text-[#1A2B48] text-[11px] mb-1 font-semibold">Starting Price</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-[#0A4BB3] font-bold text-[20px]">INR {price}</span>
                            {perPerson && <span className="text-[#8995a1] text-[11px]">/ Per Person</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageResultCard;
