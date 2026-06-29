import Footer2 from '../../components/Footer/Footer2';
import FooterInfo from '../../components/Footer/FooterInfo';
import FooterLinks from '../../components/Footer/FooterLinks';

const Footer = () => {
  return (
    <footer className="bg-[#f5f5f5] text-[#444]">
      <FooterLinks />
      <Footer2 />
      <FooterInfo />
    </footer>
  );
};

export default Footer;
