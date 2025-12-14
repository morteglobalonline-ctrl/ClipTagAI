import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { ChevronRight } from 'lucide-react';
import { testimonials } from '../../data/mock';

const TestimonialCard = ({ testimonial }) => (
  <div className="flex-shrink-0 w-80 p-6 rounded-2xl bg-white/[0.02] border border-white/5 mx-3">
    <div className="flex items-center gap-3 mb-4">
      <img
        src={testimonial.avatar}
        alt={testimonial.name}
        className="w-12 h-12 rounded-full object-cover"
      />
      <span className="font-medium text-white">{testimonial.name}</span>
    </div>
    <p className="text-gray-400 text-sm leading-relaxed">{testimonial.quote}</p>
  </div>
);

const Testimonials = () => {
  const scrollRef1 = useRef(null);
  const scrollRef2 = useRef(null);

  useEffect(() => {
    const scroll1 = scrollRef1.current;
    const scroll2 = scrollRef2.current;

    if (!scroll1 || !scroll2) return;

    let animationId;
    let position1 = 0;
    let position2 = 0;

    const animate = () => {
      position1 -= 0.5;
      position2 += 0.5;

      if (Math.abs(position1) >= scroll1.scrollWidth / 2) {
        position1 = 0;
      }
      if (position2 >= scroll2.scrollWidth / 2) {
        position2 = 0;
      }

      scroll1.style.transform = `translateX(${position1}px)`;
      scroll2.style.transform = `translateX(${position2 - scroll2.scrollWidth / 2}px)`;

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, []);

  const firstRow = testimonials.slice(0, 5);
  const secondRow = testimonials.slice(5, 10);

  return (
    <section id="testimonials" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#0a0a0b]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="relative">
        {/* Section Header */}
        <div className="text-center mb-16 px-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            What happens after you start using{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              ClipTek AI
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Theme page owners, faceless creators, and automation brands are scaling faster than ever.
          </p>
        </div>

        {/* Scrolling Testimonials Row 1 */}
        <div className="mb-6 overflow-hidden">
          <div ref={scrollRef1} className="flex" style={{ width: 'fit-content' }}>
            {[...firstRow, ...firstRow, ...firstRow].map((testimonial, index) => (
              <TestimonialCard key={`row1-${index}`} testimonial={testimonial} />
            ))}
          </div>
        </div>

        {/* Scrolling Testimonials Row 2 */}
        <div className="overflow-hidden">
          <div ref={scrollRef2} className="flex" style={{ width: 'fit-content' }}>
            {[...secondRow, ...secondRow, ...secondRow].map((testimonial, index) => (
              <TestimonialCard key={`row2-${index}`} testimonial={testimonial} />
            ))}
          </div>
        </div>

        {/* Gradient Overlays */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#0a0a0b] to-transparent pointer-events-none z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#0a0a0b] to-transparent pointer-events-none z-10" />

        {/* CTA */}
        <div className="text-center mt-16 px-4">
          <Link to="/dashboard">
            <Button className="bg-white text-black hover:bg-gray-100 font-medium px-8 py-6 text-lg rounded-xl flex items-center gap-2 mx-auto transition-all hover:scale-105">
              Start Creating
              <ChevronRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
