"use client";

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedGroupProps {
  children: React.ReactNode;
  variants?: {
    container?: Variants;
    item?: Variants;
  };
  className?: string;
  delay?: number;
}

export function AnimatedGroup({ 
  children, 
  variants, 
  className,
  delay = 0 
}: AnimatedGroupProps) {
  const defaultVariants = {
    container: {
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.1,
          delayChildren: delay,
        },
      },
    },
    item: {
      hidden: {
        opacity: 0,
        y: 20,
      },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          type: 'spring',
          bounce: 0.3,
          duration: 0.8,
        },
      },
    },
  };

  const mergedVariants = {
    container: { ...defaultVariants.container, ...variants?.container },
    item: { ...defaultVariants.item, ...variants?.item },
  };

  return (
    <motion.div
      className={cn(className)}
      variants={mergedVariants.container}
      initial="hidden"
      animate="visible"
    >
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          variants={mergedVariants.item}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

