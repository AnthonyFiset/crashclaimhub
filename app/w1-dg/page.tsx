'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, ArrowRight, ArrowLeft, CheckCircle2, Clock, Users, Award, MessageCircle, Star, Calendar, MapPin, Phone, Mail, FileText, AlertTriangle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Footer from "@/components/Footer";
import { submitLeadToLeadProsper } from '@/lib/leadprosper';

// Reuse the exact wizard UI but change Get Started link to /f1-dg
export { default } from '../w1/page';



