import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-bg-card text-brand-muted font-sans border-t border-brand-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand/Mission */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-brand-text font-bold">
              <div className="p-1.5 bg-primary rounded-lg shadow-md shadow-primary/20">
                <Flame className="w-5 h-5 fill-white" />
              </div>
              <span className="text-lg tracking-tight">Teens Church</span>
            </div>
            <p className="text-xs leading-relaxed text-brand-muted">
              Nurturing a vibrant, spirit-led, and highly skilled generation of youngsters dedicated to expressing the truth and grace of Jesus Christ in the modern world.
            </p>
            <p className="text-xs text-accent font-semibold italic">
              "Let no one despise your youth, but be an example..." - 1 Timothy 4:12
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold text-brand-text tracking-wider uppercase mb-4">Quick Links</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">Home Dashboard</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">About Ministry</Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-primary transition-colors">Youth Events</Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-primary transition-colors">Media Gallery</Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-primary transition-colors">Growth Resources</Link>
              </li>
            </ul>
          </div>

          {/* Gathering Timings */}
          <div>
            <h3 className="text-sm font-semibold text-brand-text tracking-wider uppercase mb-4">Activities</h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start space-x-2">
                <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-brand-text">Sundays: Teens Sunday School</p>
                  <p className="text-brand-muted">08:00 AM - 09:00 AM</p>
                </div>
              </li>
              <li className="flex items-start space-x-2">
                <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-brand-text">third Saturdays: Teens Connect</p>
                  <p className="text-brand-muted">03:00 PM - 05:00 PM</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="text-sm font-semibold text-brand-text tracking-wider uppercase mb-4">Contact Ministry</h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <span className="text-brand-text">Insight Bible Church Mbiabong, 10 Chief Udo Eno Street, Uyo, Akwa Ibom, Nigeria.</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-secondary shrink-0" />
                <span className="text-brand-text">+234 812 345 6789</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-secondary shrink-0" />
                <span className="text-brand-text">teens@ibcm.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Separator */}
        <div className="mt-8 pt-8 border-t border-brand-border/40 flex flex-col sm:flex-row justify-between items-center text-[11px]">
          <p>&copy; {currentYear} Teens Church. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <span className="hover:text-brand-text cursor-pointer">Privacy Statement</span>
            <span>&bull;</span>
            <span className="hover:text-brand-text cursor-pointer">Terms of Fellowships</span>
            <span>&bull;</span>
            <Link to="/login" className="text-accent hover:text-accent-hover font-medium font-semibold">Leadership Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
