import PackageCarousel from '../../../components/Packages/PackageCarousel';
import PackagesFooter from '../../../components/Packages/PackagesFooter';

const ToursPackagesContent = () => {
    const packageData = [
        {
            id: '1',
            city: 'Dubai',
            price: 'INR 6750 Onwards',
            imageUrl: '/packages/package_1.png'
        },
        {
            id: '2',
            city: 'Kuala Lumpur',
            price: 'INR 6750 Onwards',
            imageUrl: '/packages/package_2.png'
        },
        {
            id: '3',
            city: 'Pattaya',
            price: 'INR 6750 Onwards',
            imageUrl: '/packages/package_3.png'
        },
        {
            id: '4',
            city: 'Abu Dhabi',
            price: 'INR 6750 Onwards',
            imageUrl: '/packages/package_4.png'
        },
        {
            id: '5',
            city: 'Bangkok',
            price: 'INR 6750 Onwards',
            imageUrl: '/packages/package_5.png'
        }
    ];

    const sections = [
        {
            title: 'Domestic Package',
            subtitle: "Check out this popular stay that's getting more bookings than usual",
            items: packageData
        },
        {
            title: 'International package',
            subtitle: "Check out this popular stay that's getting more bookings than usual",
            items: packageData
        },
        {
            title: 'Top Destinations',
            subtitle: "Check out this popular stay that's getting more bookings than usual",
            items: packageData
        }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            {sections.map((section, idx) => (
                <PackageCarousel
                    key={idx}
                    title={section.title}
                    subtitle={section.subtitle}
                    items={section.items}
                />
            ))}
            <PackagesFooter />
        </div>
    );
};

export default ToursPackagesContent;
