const DNNSimulation = {
    disabled: true,
    calculateOverallRiskIndex: () => 0,
    generateGlobalSignals: () => []
};

if (typeof window !== 'undefined') {
    window.DNNSimulation = DNNSimulation;
}
