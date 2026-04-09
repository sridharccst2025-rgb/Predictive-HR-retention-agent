// Simulated Predictive AI Agent
window.AGENT_SETTINGS = {
    highRiskThreshold: 60,
    mediumRiskThreshold: 35,
    compensationWeight: 40,
    commuteWeight: 30
};

window.HRAgent = {
    analyzeEmployee: async function(employee) {
        // Simulate API network delay for authentic "Agentic" feel
        await new Promise(resolve => setTimeout(resolve, 800));

        let riskScore = 0;
        const thoughts = [];
        const strategies = [];
        const settings = window.AGENT_SETTINGS; // Map current dynamic settings

        // 1. Analyze Compensation vs Role
        if (employee.experience >= 5 && employee.salary < 80000) {
            riskScore += settings.compensationWeight;
            thoughts.push({
                icon: '<i class="fa-solid fa-money-bill-trend-up"></i>',
                title: 'Compensation Risk: High',
                desc: `Current salary (${employee.salary.toLocaleString()}) may be below market rate for a Senior ${employee.role} with ${employee.experience} years experience. Primary flight risk.`
            });
            strategies.push({
                icon: '<i class="fa-solid fa-arrow-trend-up"></i>',
                title: 'Market Adjustment',
                desc: `Benchmark compensation against market rate for >5 years tenure. Consider immediate adjustment.`
            });
        } else if (employee.experience < 5 && employee.salary < 50000) {
            riskScore += 15;
            thoughts.push({
                icon: '<i class="fa-solid fa-money-bill"></i>',
                title: 'Compensation Risk: Moderate',
                desc: 'Salary is slightly below entry-level average. Monitor closely.'
            });
        }

        // 2. Analyze Engagement & Satisfaction Map
        if (employee.satisfaction === "Low" || employee.engagement < 7.0) {
            riskScore += settings.commuteWeight;
            
            let engagementContext = 'General disengagement and low job satisfaction detected.';
            
            if (employee.attendance < 90) {
                engagementContext = `Low satisfaction heavily compounding with dropped attendance (${employee.attendance}%). Indicative of active disassociation.`;
                strategies.push({
                    icon: '<i class="fa-solid fa-house-laptop"></i>',
                    title: 'Intervention Required',
                    desc: 'Assign 1-on-1 wellness check. Allow flexible time off to prevent complete burnout.'
                });
            }
            
            thoughts.push({
                icon: '<i class="fa-solid fa-face-frown"></i>',
                title: 'Engagement Decline',
                desc: engagementContext
            });
        } else if (employee.attendance < 90) {
            riskScore += 15; 
            thoughts.push({
                icon: '<i class="fa-solid fa-calendar-xmark"></i>',
                title: 'Attendance Risk',
                desc: `Employee attendance is ${employee.attendance}%. Historically correlates with burnout if prolonged.`
            });
        }

        // 3. Analyze Career Progression
        if (employee.experience >= 4 && employee.satisfaction !== "High") {
            riskScore += 20;
            thoughts.push({
                icon: '<i class="fa-solid fa-stairs"></i>',
                title: 'Career Stagnation',
                desc: `Tenure at ${employee.experience} years without high job satisfaction indicates risk of seeking growth externally.`
            });
            strategies.push({
                icon: '<i class="fa-solid fa-graduation-cap"></i>',
                title: 'Leadership Track',
                desc: 'Enroll in upcoming leadership development program and outline clear promotion milestones.'
            });
        }

        // 4. Performance Context (High performers are flight risks)
        if (employee.performance > 4.5 && riskScore > 30) {
            riskScore += 10;
            thoughts.push({
                icon: '<i class="fa-solid fa-star"></i>',
                title: 'Key Talent Flight Risk',
                desc: 'Top performer with multiple risk factors. Loss would heavily impact project delivery.'
            });
            strategies.push({
                icon: '<i class="fa-solid fa-award"></i>',
                title: 'Retention Bonus',
                desc: 'Offer a 10% equity refresher or spot bonus to secure immediate commitment.'
            });
        }

        // Finalize Risk Level using dynamic Settings Thresholds
        let riskLevel = "Low";
        if (riskScore >= settings.highRiskThreshold) riskLevel = "High";
        else if (riskScore >= settings.mediumRiskThreshold) riskLevel = "Medium";

        // Default strategy if no specific risks found
        if (strategies.length === 0) {
            thoughts.push({
                icon: '<i class="fa-solid fa-check-circle" style="color: var(--risk-low)"></i>',
                title: 'Stable Profile',
                desc: 'No significant retention risks identified. Employee appears satisfied and fairly compensated.'
            });
            strategies.push({
                icon: '<i class="fa-solid fa-mug-hot"></i>',
                title: 'Maintain Engagement',
                desc: 'Continue regular 1-on-1s and provide positive feedback.'
            });
        }

        return { riskLevel, thoughts, strategies };
    }
};
