// import React, { useEffect, useRef, useState } from 'react';
// import * as d3 from 'd3';
// import ReactDOM from 'react-dom/client';

// const PieChart = ({
//     rawData = [],
//     labelField = 'name',
//     valueField = 'value',
//     margin = { top: 20, right: 20, bottom: 20, left: 20 },
//     showLegend = true,
//     showLabels = true,
//     colorScheme = {},
//     tooltipRenderer = null,
//     innerRadius = 0,
//     outerRadius
// }) => {
//     const containerRef = useRef();
//     const svgRef = useRef();
//     const tooltipRef = useRef();
//     const tooltipEl = tooltipRef.current;
//     const rootRef = useRef();
//     const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

//     // Resize observer
//     useEffect(() => {
//         const observer = new ResizeObserver(([entry]) => {
//             const { width, height } = entry.contentRect;
//             setDimensions({ width, height });
//         });
//         if (containerRef.current) observer.observe(containerRef.current);
//         return () => observer.disconnect();
//     }, []);

//     useEffect(() => {
//         const { width, height } = dimensions;
//         if (!width || !height || !rawData.length) return;

//         const radius = outerRadius ?? Math.min(width, height) / 2 - Math.max(...Object.values(margin));
//         const svg = d3.select(svgRef.current);
//         svg.selectAll('*').remove();

//         const chart = svg
//             .attr('width', width)
//             .attr('height', height)
//             .append('g')
//             .attr('transform', `translate(${width / 2}, ${height / 2})`);

//         const pie = d3.pie()
//             .value(d => d[valueField])
//             .sort(null);

//         const arc = d3.arc()
//             .innerRadius(innerRadius)
//             .outerRadius(radius);

//         const color = d3.scaleOrdinal()
//             .domain(rawData.map(d => d[labelField]))
//             .range(rawData.map((d, i) => colorScheme[d[labelField]] || d3.schemeTableau10[i % 10]));

//         const pieData = pie(rawData);

//         // Draw slices
//         chart.selectAll('path')
//             .data(pieData)
//             .join('path')
//             .attr('d', arc)
//             .attr('fill', d => color(d.data[labelField]))
//             .attr('stroke', '#fff')
//             .attr('stroke-width', 2)
//             .on('mouseover', (event, d) => {
//                 // Zoom in slice by scaling up slightly
//                 d3.select(event.currentTarget).raise()
//                     .transition()
//                     .duration(200)
//                     .attr('transform', d => {
//                         // Calculate centroid for transform origin
//                         const [x, y] = arc.centroid(d);
//                         return `translate(${x},${y}) scale(1.1) translate(${-x},${-y})`;
//                     })

//                 // Tooltip code remains same
//                 const tooltipContent = tooltipRenderer?.(d.data);

//                 if (tooltipEl) {
//                     const { left, top } = containerRef.current.getBoundingClientRect();
//                     tooltipEl.style.left = `${event.pageX - left + 10}px`;
//                     tooltipEl.style.top = `${event.clientY - top - 20}px`;
//                     tooltipEl.style.opacity = 1;

//                     if (React.isValidElement(tooltipContent)) {
//                         if (!rootRef.current) rootRef.current = ReactDOM.createRoot(tooltipEl);
//                         rootRef.current.render(tooltipContent);
//                     } else {
//                         tooltipEl.innerHTML = tooltipContent;
//                     }
//                 }
//             })
//             .on('mousemove', (event) => {
//                 const containerBox = containerRef.current.getBoundingClientRect();
//                 tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
//                 tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
//             })
//             .on('mouseout', (event) => {
//                 // Reset slice scale to normal
//                 d3.select(event.currentTarget)
//                     .transition()
//                     .duration(200)
//                     .attr('transform', 'translate(0,0) scale(1)');

//                 if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
//             });

//         if (showLabels) {
//             const outerArc = d3.arc()
//                 .innerRadius(radius * 1.05)
//                 .outerRadius(radius * 1.05);

//             // Draw leader lines
//             chart.selectAll('polyline')
//                 .data(pieData)
//                 .join('polyline')
//                 .attr('stroke', 'black')
//                 .attr('stroke-width', 1)
//                 .attr('fill', 'none')
//                 .style('z-index', 2)
//                 .attr('points', d => {
//                     const posA = arc.centroid(d);
//                     const posB = outerArc.centroid(d);
//                     const posC = [...posB];
//                     posC[0] = (d.startAngle + d.endAngle) / 2 < Math.PI ? posC[0] + 15 : posC[0] - 15;
//                     return [posA, posB, posC];
//                 });

//             // Draw labels with value
//             chart.selectAll('text')
//                 .data(pieData)
//                 .join('text')
//                 .attr('transform', d => {
//                     const pos = outerArc.centroid(d);
//                     pos[0] = (d.startAngle + d.endAngle) / 2 < Math.PI ? pos[0] + 20 : pos[0] - 20;
//                     return `translate(${pos})`;
//                 })
//                 .attr('text-anchor', d => ((d.startAngle + d.endAngle) / 2 < Math.PI ? 'start' : 'end'))
//                 .attr('dy', '0.35em')
//                 .style('font-size', '13px')
//                 .style('fill', '#333')

//                 .text(d => `${d.data[labelField]}: ${d.data[valueField]}%`);
//         }



//         // Legend
//         if (showLegend) {
//             const legend = svg.append('g')
//                 .attr('transform', `translate(${width - 120}, ${margin.top})`);
//             rawData.forEach((d, i) => {
//                 const row = legend.append('g').attr('transform', `translate(0, ${i * 20})`);
//                 row.append('rect').attr('width', 12).attr('height', 12).attr('fill', color(d[labelField]));
//                 row.append('text')
//                     .attr('x', 18)
//                     .attr('y', 10)
//                     .text(d[labelField])
//                     .style('font-size', '12px');
//             });
//         }
//     }, [dimensions, rawData, labelField, valueField, colorScheme, showLabels, showLegend]);

//     return (
//         <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
//             <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
//             <div
//                 ref={tooltipRef}
//                 style={{
//                     position: 'absolute',
//                     pointerEvents: 'none',
//                     zIndex: 10,
//                 }}
//             />
//         </div>
//     );
// };

// export default PieChart;

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import ReactDOM from 'react-dom/client';

const PieChart = ({
    rawData = [],
    labelField = 'name',
    valueField = 'value',
    margin = { top: 20, right: 20, bottom: 20, left: 20 },
    showLegend = true,
    showLabels = true,
    colorScheme = {},
    tooltipRenderer = null,
    innerRadius = 0,
    outerRadius
}) => {
    const containerRef = useRef();
    const svgRef = useRef();
    const tooltipRef = useRef();
    const tooltipEl = tooltipRef.current;
    const rootRef = useRef();
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    // Resize observer
    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setDimensions({ width, height });
        });
        if (containerRef.current) observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const { width, height } = dimensions;
        if (!width || !height || !rawData.length) return;

        const radius = outerRadius ?? Math.min(width, height) / 2 - Math.max(...Object.values(margin));
        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const chart = svg
            .attr('width', width)
            .attr('height', height)
            .append('g')
            .attr('transform', `translate(${width / 2}, ${height / 2})`);

        const pie = d3.pie()
            .value(d => d[valueField])
            .sort(null);

        const arc = d3.arc()
            .innerRadius(innerRadius)
            .outerRadius(radius);

        const color = d3.scaleOrdinal()
            .domain(rawData.map(d => d[labelField]))
            .range(rawData.map((d, i) => colorScheme[d[labelField]] || d3.schemeTableau10[i % 10]));

        const pieData = pie(rawData);

        // Create a container group for slices and labels
        const sliceGroup = chart.append('g');
        const labelGroup = chart.append('g');

        // Draw slices
        sliceGroup.selectAll('path')
            .data(pieData)
            .join('path')
            .attr('d', arc)
            .attr('fill', d => color(d.data[labelField]))
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .on('mouseover', (event, d) => {
                // Zoom in slice by scaling up slightly
                d3.select(event.currentTarget).raise()
                    .transition()
                    .duration(200)
                    .attr('transform', d => {
                        const [x, y] = arc.centroid(d);
                        return `translate(${x},${y}) scale(1.05) translate(${-x},${-y})`;
                    });

                // Tooltip code remains same
                const newData = { ...d.data, key: d.data[labelField] }
                delete newData[labelField]
                const tooltipContent = tooltipRenderer?.(newData);

                if (tooltipEl) {
                    const { left, top } = containerRef.current.getBoundingClientRect();
                    tooltipEl.style.left = `${event.pageX - left + 10}px`;
                    tooltipEl.style.top = `${event.clientY - top - 20}px`;
                    tooltipEl.style.opacity = 1;

                    if (React.isValidElement(tooltipContent)) {
                        if (!rootRef.current) rootRef.current = ReactDOM.createRoot(tooltipEl);
                        rootRef.current.render(tooltipContent);
                    } else {
                        tooltipEl.innerHTML = tooltipContent;
                    }
                }

                // Move labels in front of slices when hovered
                labelGroup.selectAll('text')
                    .style('z-index', 1); // Ensure labels go in front
            })
            .on('mousemove', (event) => {
                const containerBox = containerRef.current.getBoundingClientRect();
                tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
                tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
            })
            .on('mouseout', (event) => {
                // Reset slice scale to normal
                d3.select(event.currentTarget)
                    .transition()
                    .duration(200)
                    .attr('transform', 'translate(0,0) scale(1)');

                if (tooltipRef.current) tooltipRef.current.style.opacity = 0;

                // Return labels behind the slices
                labelGroup.selectAll('text')
                    .style('z-index', -1); // Move labels behind slices
            });

        if (showLabels) {
            const outerArc = d3.arc()
                .innerRadius(radius * 1.05)
                .outerRadius(radius * 1.05);

            // Draw leader lines
            labelGroup.selectAll('polyline')
                .data(pieData)
                .join('polyline')
                .attr('stroke', 'black')
                .attr('stroke-width', 1)
                .attr('fill', 'none')
                .attr('points', d => {
                    const posA = arc.centroid(d);
                    const posB = outerArc.centroid(d);
                    const posC = [...posB];
                    posC[0] = (d.startAngle + d.endAngle) / 2 < Math.PI ? posC[0] + 15 : posC[0] - 15;
                    return [posA, posB, posC];
                });

            // Draw labels with value
            labelGroup.selectAll('text')
                .data(pieData)
                .join('text')
                .attr('transform', d => {
                    const pos = outerArc.centroid(d);
                    pos[0] = (d.startAngle + d.endAngle) / 2 < Math.PI ? pos[0] + 20 : pos[0] - 20;
                    return `translate(${pos})`;
                })
                .attr('text-anchor', d => ((d.startAngle + d.endAngle) / 2 < Math.PI ? 'start' : 'end'))
                .attr('dy', '0.35em')
                .style('font-size', '13px')
                .style('fill', '#333')
                .text(d => `${d.data[labelField]}: ${d.data[valueField]}%`);
        }

        // Legend
        if (showLegend) {
            const legend = svg.append('g')
                .attr('transform', `translate(${width - 120}, ${margin.top})`);
            rawData.forEach((d, i) => {
                const row = legend.append('g').attr('transform', `translate(0, ${i * 20})`);
                row.append('rect').attr('width', 12).attr('height', 12).attr('fill', color(d[labelField]));
                row.append('text')
                    .attr('x', 18)
                    .attr('y', 10)
                    .text(d[labelField])
                    .style('font-size', '12px');
            });
        }
    }, [dimensions, rawData, labelField, valueField, colorScheme, showLabels, showLegend, innerRadius, outerRadius]);

    return (
        <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
            <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
            <div
                ref={tooltipRef}
                style={{
                    position: 'absolute',
                    pointerEvents: 'none',
                    zIndex: 10,
                }}
            />
        </div>
    );
};

export default PieChart;
