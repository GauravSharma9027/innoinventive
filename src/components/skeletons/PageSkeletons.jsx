import {
    BaseSkeleton,
    ButtonSkeleton,
    CardSkeleton,
    FormFieldSkeleton,
    ImageSkeleton,
    TextSkeleton,
} from "./SkeletonPrimitives";

const PageSkeletonWrapper = ({ label, children }) => (
    <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className="w-full min-h-screen bg-[#061633] text-white"
    >
        <span className="sr-only">{label}</span>
        {children}
    </div>
);

export const AboutPageSkeleton = () => (
    <PageSkeletonWrapper label="Loading About page">
        {/* AboutHero match */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="space-y-6">
                    <BaseSkeleton className="h-7 w-44 rounded-full" />
                    <TextSkeleton lines={2} lineClassName="h-10 sm:h-12" lastLineWidth="w-4/5" />
                    <TextSkeleton lines={3} lineClassName="h-4" lastLineWidth="w-3/4" />
                    <div className="flex flex-wrap gap-3 pt-2">
                        <ButtonSkeleton className="h-12 w-44" />
                        <ButtonSkeleton className="h-12 w-40" />
                    </div>
                </div>
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[26px] border border-cyan-300/[0.12] bg-[#071A38] p-2">
                    <ImageSkeleton className="rounded-[20px]" />
                </div>
            </div>
        </section>

        {/* AboutOurJourney match */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
            <div className="mb-8 flex items-end justify-between">
                <div className="space-y-3">
                    <BaseSkeleton className="h-3.5 w-36" />
                    <BaseSkeleton className="h-9 w-72 sm:w-96" />
                </div>
                <BaseSkeleton className="h-9 w-24 rounded-full" />
            </div>
            <div className="grid gap-8 md:grid-cols-2">
                <div className="h-[320px] sm:h-[380px]">
                    <ImageSkeleton className="rounded-[25px]" />
                </div>
                <CardSkeleton className="flex h-[320px] flex-col justify-between sm:h-[380px]">
                    <div className="flex items-center gap-3">
                        <BaseSkeleton className="h-10 w-10 rounded-xl" />
                        <BaseSkeleton className="h-4 w-32" />
                    </div>
                    <div className="space-y-4">
                        <TextSkeleton lines={2} lineClassName="h-8" lastLineWidth="w-3/4" />
                        <TextSkeleton lines={3} lineClassName="h-4" lastLineWidth="w-5/6" />
                    </div>
                    <BaseSkeleton className="h-4 w-40" />
                </CardSkeleton>
            </div>
        </section>
    </PageSkeletonWrapper>
);

export const ServicesPageSkeleton = () => (
    <PageSkeletonWrapper label="Loading Services page">
        {/* ServicesHero match */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-2">
                <div className="space-y-6">
                    <BaseSkeleton className="h-7 w-48 rounded-full" />
                    <TextSkeleton lines={2} lineClassName="h-10 sm:h-12" lastLineWidth="w-4/5" />
                    <TextSkeleton lines={3} lineClassName="h-4" lastLineWidth="w-3/4" />
                    <div className="flex flex-wrap gap-3 pt-2">
                        <ButtonSkeleton className="h-12 w-44" />
                        <ButtonSkeleton className="h-12 w-40" />
                    </div>
                </div>
                <div className="h-[320px] sm:h-[400px]">
                    <ImageSkeleton className="rounded-[26px]" />
                </div>
            </div>
        </section>

        {/* ServicesPortfolio match */}
        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
            <CardSkeleton className="rounded-[30px] p-6 sm:p-8 lg:p-10">
                <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr]">
                    <div className="flex flex-col justify-between space-y-6">
                        <div className="space-y-4">
                            <BaseSkeleton className="h-3.5 w-36" />
                            <TextSkeleton lines={2} lineClassName="h-10" lastLineWidth="w-2/3" />
                            <TextSkeleton lines={3} lineClassName="h-4" lastLineWidth="w-4/5" />
                        </div>
                        <ButtonSkeleton className="h-11 w-44" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <BaseSkeleton key={index} className="h-[112px] rounded-2xl" />
                        ))}
                    </div>
                </div>
            </CardSkeleton>
        </section>
    </PageSkeletonWrapper>
);

export const ProjectsPageSkeleton = () => (
    <PageSkeletonWrapper label="Loading Projects page">
        {/* ProjectsHero match */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 text-center sm:px-6 lg:px-10 lg:py-16">
            <div className="mx-auto flex max-w-2xl flex-col items-center space-y-5">
                <BaseSkeleton className="h-7 w-40 rounded-full" />
                <BaseSkeleton className="h-11 w-4/5 sm:h-13" />
                <TextSkeleton lines={2} className="w-full max-w-xl" lineClassName="h-4" lastLineWidth="w-3/4 mx-auto" />
            </div>
        </section>

        {/* Filter pills + 3-column ProjectCard grid match */}
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
            <div className="mb-8 flex flex-wrap justify-center gap-2.5">
                {Array.from({ length: 6 }).map((_, index) => (
                    <ButtonSkeleton key={index} className="h-9 w-28" />
                ))}
            </div>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <CardSkeleton key={index} className="space-y-4 p-3">
                        <div className="h-60 lg:h-[158px]">
                            <ImageSkeleton className="rounded-[10px]" />
                        </div>
                        <div className="space-y-3 px-2 pb-2">
                            <BaseSkeleton className="h-5 w-3/4" />
                            <TextSkeleton lines={2} lineClassName="h-3.5" lastLineWidth="w-5/6" />
                            <div className="flex gap-2 pt-1">
                                <BaseSkeleton className="h-6 w-16 rounded-full" />
                                <BaseSkeleton className="h-6 w-20 rounded-full" />
                            </div>
                        </div>
                    </CardSkeleton>
                ))}
            </div>
        </section>
    </PageSkeletonWrapper>
);

export const ContactPageSkeleton = () => (
    <PageSkeletonWrapper label="Loading Contact page">
        {/* ContactHero match */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
            <div className="mx-auto flex max-w-2xl flex-col items-center space-y-5">
                <BaseSkeleton className="h-7 w-36 rounded-full" />
                <BaseSkeleton className="h-11 w-3/4 sm:h-13" />
                <TextSkeleton lines={2} className="w-full max-w-xl" lineClassName="h-4" lastLineWidth="w-2/3 mx-auto" />
            </div>
        </section>

        {/* ContactFormSection match */}
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="space-y-4">
                    <CardSkeleton className="space-y-3">
                        <BaseSkeleton className="h-5 w-40" />
                        <TextSkeleton lines={2} lineClassName="h-3.5" lastLineWidth="w-4/5" />
                    </CardSkeleton>
                    <CardSkeleton className="space-y-3">
                        <BaseSkeleton className="h-5 w-44" />
                        <TextSkeleton lines={2} lineClassName="h-3.5" lastLineWidth="w-3/4" />
                    </CardSkeleton>
                </div>
                <CardSkeleton className="space-y-5 p-6 sm:p-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormFieldSkeleton />
                        <FormFieldSkeleton />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormFieldSkeleton />
                        <FormFieldSkeleton />
                    </div>
                    <FormFieldSkeleton multiline />
                    <ButtonSkeleton className="h-12 w-48" />
                </CardSkeleton>
            </div>
        </section>
    </PageSkeletonWrapper>
);

export const LegalPageSkeleton = () => (
    <PageSkeletonWrapper label="Loading document">
        <section className="mx-auto max-w-[1100px] px-4 py-14 sm:px-6 lg:px-10">
            <div className="mb-10 space-y-4">
                <BaseSkeleton className="h-7 w-36 rounded-full" />
                <BaseSkeleton className="h-11 w-2/3" />
                <TextSkeleton lines={2} lineClassName="h-4" lastLineWidth="w-1/2" />
            </div>
            <div className="space-y-6">
                {Array.from({ length: 4 }).map((_, index) => (
                    <CardSkeleton key={index} className="space-y-3">
                        <BaseSkeleton className="h-6 w-56" />
                        <TextSkeleton lines={3} lineClassName="h-3.5" lastLineWidth="w-4/5" />
                    </CardSkeleton>
                ))}
            </div>
        </section>
    </PageSkeletonWrapper>
);
