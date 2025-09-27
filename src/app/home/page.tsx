
"use client";

import { useTransition, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AletheiaAIIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight, TrendingUp, DollarSign, Timer, Briefcase, Bot, ShieldCheck, GitMerge, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

const navLinks = [
    { name: "Solutions", href: "#solutions" },
    { name: "Benefits", href: "#benefits" },
    { name: "ROI", href: "#roi" },
    { name: "Case Studies", href: "#case-studies" },
    { name: "Contact", href: "#contact" },
];

const valueProps = [
    {
        icon: TrendingUp,
        title: "Reduced Downtime, Increased Revenue",
        description: "Minimize outages and keep customers satisfied with proactive, automated incident resolution that protects your bottom line.",
        metric: "99.9% system uptime achieved"
    },
    {
        icon: DollarSign,
        title: "Lower Operational Costs",
        description: "Slash manual toil by automating up to 80% of incident response, freeing up your elite engineers for high-value work.",
        metric: "30% decrease in operational expenses"
    },
    {
        icon: Briefcase,
        title: "Data-Driven Decisions",
        description: "Gain real-time analytics that optimize system performance and inform your strategic roadmap for future growth.",
        metric: "40% reduction in incident resolution time"
    }
];

const howItWorksSteps = [
    {
        icon: Bot,
        title: "AI-Powered Incident Detection",
        description: "Our AI agents monitor your systems 24/7, correlating signals to identify critical risks before they impact users.",
        benefit: "Prevents revenue loss by catching issues early."
    },
    {
        icon: ShieldCheck,
        title: "Immediate Automated Fixes",
        description: "For known issues, Aletheia executes predefined runbooks instantly, reducing manual labor and human error.",
        benefit: "Slashes mean time to resolution (MTTR)."
    },
    {
        icon: GitMerge,
        title: "Human-in-the-Loop Review",
        description: "For novel or high-risk incidents, the AI proposes a solution for your team to approve, ensuring control and compliance.",
        benefit: "Balances speed with safety and governance."
    },
    {
        icon: TrendingUp,
        title: "Continuous Learning & Improvement",
        description: "Every incident and resolution feeds back into the AI model, continuously improving system resilience and efficiency.",
        benefit: "Creates a self-healing infrastructure."
    }
];

const caseStudies = [
    { name: "Enterprise Corp", logo: "https://picsum.photos/seed/logo1/140/60", dataAiHint: "company logo" },
    { name: "Innovate Inc", logo: "https://picsum.photos/seed/logo2/140/60", dataAiHint: "company logo" },
    { name: "Global Tech", logo: "https://picsum.photos/seed/logo3/140/60", dataAiHint: "company logo" },
    { name: "Quantum Solutions", logo: "https://picsum.photos/seed/logo4/140/60", dataAiHint: "company logo" },
    { name: "Synergy Systems", logo: "https://picsum.photos/seed/logo5/140/60", dataAiHint: "company logo" },
    { name: "NextGen Dynamic", logo: "https://picsum.photos/seed/logo6/140/60", dataAiHint: "company logo" },
]

const animatedPunchlines = ["Smarter Insights", "Faster Fixes", "Uninterrupted Operations"];

export default function LandingPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [punchlineIndex, setPunchlineIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPunchlineIndex((prevIndex) => (prevIndex + 1) % animatedPunchlines.length);
    }, 3000); // Change punchline every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const handleNavigation = (path: string) => {
    startTransition(() => {
      router.push(path);
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
        {/* Header */}
        <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link href="/" className="flex items-center gap-2">
                        <AletheiaAIIcon className="h-8 w-8 text-primary" />
                        <span className="text-xl font-bold text-primary">Aletheia AI</span>
                    </Link>
                    <nav className="hidden md:flex items-center space-x-8">
                        {navLinks.map(link => (
                            <Link key={link.name} href={link.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                                {link.name}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>
        </header>

        <main className="flex-grow">
            {/* Hero Section */}
            <section className={cn(
                "relative flex h-[calc(100vh-4rem)] w-full flex-col items-center justify-center text-center",
                "bg-gradient-to-br from-background via-blue-50/50 to-background animated-gradient"
            )}>
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-12 duration-500">
                        <div className="delay-200">
                            <AletheiaAIIcon className="h-24 w-24 text-primary" />
                        </div>
                        <div className="text-center delay-400">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary">
                                Redefining IT Resilience<br className="hidden sm:inline" />
                                <span className="relative inline-block h-20 w-full overflow-hidden">
                                {animatedPunchlines.map((punchline, index) => (
                                    <span
                                    key={index}
                                    className={cn(
                                        "absolute w-full left-0 transition-all duration-500 ease-in-out text-primary",
                                        punchlineIndex === index
                                        ? 'opacity-100 translate-x-0'
                                        : 'opacity-0 -translate-x-4'
                                    )}
                                    style={{
                                        transitionDelay: punchlineIndex === index ? '200ms' : '0ms'
                                    }}
                                    >
                                    {punchline}
                                    </span>
                                ))}
                                </span>
                            </h1>
                            <p className="mt-4 text-xl md:text-2xl font-semibold text-muted-foreground max-w-4xl mx-auto">
                                Unlock measurable business growth with AI-powered automation that safeguards uptime, accelerates recovery, and keeps operations running.
                            </p>
                        </div>
                        <div className="mt-8 flex flex-col sm:flex-row gap-4 delay-600">
                            <Button 
                                size="lg"
                                onClick={() => handleNavigation('/login')}
                                disabled={isPending}
                                className="transition-transform duration-300 ease-in-out hover:scale-105"
                            >
                                {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                                Get Started – Drive Efficiency
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                className="transition-transform duration-300 ease-in-out hover:scale-105"
                                disabled={isPending}
                            >
                                Request a Demo – See Value Live
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Business Value Proposition Section */}
            <section id="benefits" className="py-20 lg:py-28 bg-muted/40">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                         <h2 className="text-3xl lg:text-4xl font-bold text-primary">What Aletheia Delivers to Your Business</h2>
                         <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Focus on outcomes that matter: reliability, efficiency, and growth.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {valueProps.map((prop, i) => (
                             <Card key={prop.title} className="text-center transform transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl">
                                <CardHeader>
                                    <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
                                        <prop.icon className="h-8 w-8 text-primary" />
                                    </div>
                                    <CardTitle className="mt-4 text-xl">{prop.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">{prop.description}</p>
                                    <p className="mt-4 text-sm font-semibold text-accent italic">“{prop.metric}”</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>
            
            {/* ROI Focus Section */}
            <section id="roi" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-3xl lg:text-4xl font-bold text-primary">Proven ROI for Enterprises</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                Our platform isn't just about fixing issues faster; it's about creating tangible business value.
                                Here's what our customers experience.
                            </p>
                            <div className="mt-8 space-y-4">
                                <div className="flex items-center">
                                    <CheckCircleIcon className="h-6 w-6 text-green-500 mr-4"/>
                                    <p className="text-lg">
                                        <span className="font-bold">40% reduction</span> in incident resolution time (MTTR)
                                    </p>
                                </div>
                                <div className="flex items-center">
                                    <CheckCircleIcon className="h-6 w-6 text-green-500 mr-4"/>
                                    <p className="text-lg">
                                        <span className="font-bold">30% decrease</span> in operational expenses
                                    </p>
                                </div>
                                 <div className="flex items-center">
                                    <CheckCircleIcon className="h-6 w-6 text-green-500 mr-4"/>
                                    <p className="text-lg">
                                        <span className="font-bold">99.9% system uptime</span> achieved across critical services
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-muted/40 p-8 rounded-lg">
                            <Image 
                                src="https://picsum.photos/seed/charts/600/400"
                                alt="ROI Charts"
                                width={600}
                                height={400}
                                className="rounded-lg shadow-lg"
                                data-ai-hint="bar graphs"
                            />
                        </div>
                    </div>
                </div>
            </section>
            
            {/* How It Works Section */}
            <section id="solutions" className="py-20 lg:py-28 bg-muted/40">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl lg:text-4xl font-bold text-primary">A Four-Step Path to Autonomous Operations</h2>
                        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">From detection to resolution, our platform provides a clear, controlled path to automation.</p>
                    </div>
                    <div className="relative">
                        <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-8 w-0.5 h-[calc(100%-4rem)] bg-border"></div>
                        {howItWorksSteps.map((step, i) => (
                           <div key={step.title} className={cn("flex flex-col lg:flex-row items-center gap-8 mb-12", i % 2 !== 0 && "lg:flex-row-reverse")}>
                               <div className="lg:w-5/12">
                                   <div className="flex items-center gap-4">
                                       <div className="bg-primary text-primary-foreground rounded-full h-12 w-12 flex items-center justify-center font-bold text-xl z-10">{i + 1}</div>
                                       <h3 className="text-2xl font-semibold text-primary">{step.title}</h3>
                                   </div>
                                   <p className="mt-4 text-muted-foreground">{step.description}</p>
                                   <p className="mt-2 text-accent font-semibold text-sm">{step.benefit}</p>
                               </div>
                               <div className={cn("hidden lg:block w-2/12", i % 2 === 0 ? "text-right" : "text-left")}>
                                   <div className="bg-primary/20 rounded-full p-4 inline-block z-10 relative">
                                        <step.icon className="h-8 w-8 text-primary" />
                                   </div>
                               </div>
                               <div className="lg:hidden p-4 bg-primary/20 rounded-full w-fit">
                                    <step.icon className="h-8 w-8 text-primary" />
                               </div>
                           </div>
                        ))}
                    </div>
                </div>
            </section>
            
            {/* Case Studies Section */}
            <section id="case-studies" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl lg:text-4xl font-bold text-primary">Trusted by Leading Enterprises</h2>
                        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">We partner with innovators to drive real-world results.</p>
                    </div>
                     <Carousel opts={{ align: "start", loop: true }} className="w-full">
                        <CarouselContent>
                            {caseStudies.map((study, index) => (
                                <CarouselItem key={index} className="md:basis-1/3 lg:basis-1/5">
                                    <div className="p-1">
                                        <Card className="bg-muted/40 border-0">
                                            <CardContent className="flex aspect-video items-center justify-center p-6">
                                                <Image 
                                                    src={study.logo}
                                                    alt={study.name}
                                                    width={140}
                                                    height={60}
                                                    data-ai-hint={study.dataAiHint}
                                                    className="grayscale opacity-60"
                                                />
                                            </CardContent>
                                        </Card>
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious />
                        <CarouselNext />
                    </Carousel>
                </div>
            </section>
            
             {/* Final CTA Section */}
            <section id="contact" className="py-20 lg:py-28 bg-primary text-primary-foreground">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl lg:text-4xl font-bold">Transform Your Operations. Maximize Your ROI.</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-primary-foreground/80">Ready to see how Aletheia AI can impact your business? Get a complimentary assessment of your current operations.</p>
                    <Button
                        size="lg"
                        variant="secondary"
                        className="mt-8 transition-transform duration-300 ease-in-out hover:scale-105"
                    >
                       Get Your Free Assessment
                    </Button>
                </div>
            </section>
        </main>
        
        {/* Footer */}
        <footer className="py-12 bg-muted/40">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div>
                        <h3 className="font-semibold text-primary">Aletheia AI</h3>
                         <p className="text-sm text-muted-foreground mt-2">© {new Date().getFullYear()} Aletheia AI, Inc. All rights reserved.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-primary">Resources</h3>
                        <ul className="mt-2 space-y-2 text-sm">
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Whitepapers</Link></li>
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Partnerships</Link></li>
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Certifications</Link></li>
                        </ul>
                    </div>
                     <div>
                        <h3 className="font-semibold text-primary">Company</h3>
                        <ul className="mt-2 space-y-2 text-sm">
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">About Us</Link></li>
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Careers</Link></li>
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Contact</Link></li>
                        </ul>
                    </div>
                     <div>
                        <h3 className="font-semibold text-primary">Support</h3>
                        <ul className="mt-2 space-y-2 text-sm">
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Business Support</Link></li>
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">Documentation</Link></li>
                            <li><Link href="#" className="text-muted-foreground hover:text-primary">System Status</Link></li>
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    </div>
  );
}

function CheckCircleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    )
}

    

    

    
