type ApprovedResult = {
    text: string;
    sentence: string;
    hasFigure: boolean;
    headline?: string;
};
export declare function generateCaseStudy(args: {
    your_sector?: string;
    customer_name: string;
    customer_industry?: string;
    mode?: string;
    interview_notes?: string;
    challenge?: string;
    solution?: string;
    results?: string;
    customer_quote?: string;
    your_product: string;
    business_model?: string;
    /** Internal only (customer_result_to_content): the results are one locked sentence. Not part of any tool schema. */
    locked_result?: boolean;
}, approvedResult?: ApprovedResult): string;
export {};
//# sourceMappingURL=case-study-generator.d.ts.map