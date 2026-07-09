// import React, { useEffect, useRef, useState } from 'react';
// import * as d3 from 'd3';
// import ReactDOM from 'react-dom/client';

// const LineChart = ({
//     rawData = [],
//     xFieldName,
//     margin = { top: 20, right: 30, bottom: 40, left: 60 },
//     showGridX = true,
//     showGridY = true,
//     showLegend = true,
//     colorScheme = {},
//     tooltipRenderer = null,
//     smoothLine = false,
//     stacked = false
// }) => {
//     const containerRef = useRef();
//     const svgRef = useRef();
//     const tooltipRef = useRef();
//     const rootRef = useRef();
//     const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

//     useEffect(() => {
//         const observer = new ResizeObserver(([entry]) => {
//             const { width, height } = entry.contentRect;
//             setDimensions({ width, height });
//         });
//         if (containerRef.current) observer.observe(containerRef.current);
//         return () => observer.disconnect();
//     }, []);

//     const transformed = rawData.map(d => ({
//         name: d[xFieldName],
//         series: Object.entries(d).filter(([k]) => k !== xFieldName).map(([k, v]) => ({ key: k, value: v }))
//     }));

//     useEffect(() => {
//         const { width, height } = dimensions;
//         if (!width || !height || !rawData.length) return;

//         const svg = d3.select(svgRef.current);
//         svg.selectAll('*').remove();

//         const chartWidth = width - margin.left - margin.right;
//         const chartHeight = height - margin.top - margin.bottom;

//         const keys = Object.keys(rawData[0]).filter(k => k !== xFieldName);

//         const color = d3.scaleOrdinal()
//             .domain(keys)
//             .range(keys.map(k => colorScheme[k] || d3.schemeTableau10[keys.indexOf(k) % 10]));

//         const x = d3.scalePoint()
//             .domain(rawData.map(d => d[xFieldName]))
//             .range([0, chartWidth]);

//         const stack = d3.stack()
//             .keys(keys)
//             .order(d3.stackOrderNone)
//             .offset(d3.stackOffsetNone);

//         const stackedData = stack(rawData);

//         const yMax = stacked
//             ? d3.max(stackedData[stackedData.length - 1], d => d[1])
//             : d3.max(rawData, d => d3.max(keys, key => d[key]));

//         const y = d3.scaleLinear()
//             .domain([0, yMax])
//             .nice()
//             .range([chartHeight, 0]);

//         const chart = svg
//             .attr('width', width)
//             .attr('height', height)
//             .append('g')
//             .attr('transform', `translate(${margin.left},${margin.top})`);

//         // Grid
//         if (showGridY) {
//             chart.append('g')
//                 .call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat(''))
//                 .attr('stroke-opacity', 0.1)
//                 .attr('stroke-dasharray', '2,2');
//         }
//         if (showGridX) {
//             chart.append('g')
//                 .attr('transform', `translate(0,${chartHeight})`)
//                 .call(d3.axisBottom(x).tickSize(-chartHeight).tickFormat(''))
//                 .attr('stroke-opacity', 0.1)
//                 .attr('stroke-dasharray', '2,2');
//         }

//         // Line generator
//         const line = d3.line()
//             .x((d, i) => x(rawData[i][xFieldName]))
//             .y(d => y(d[1]));

//         if (smoothLine) line.curve(d3.curveMonotoneX);

//         // Draw lines
//         if (stacked) {
//             stackedData.forEach((series, i) => {
//                 chart.append('path')
//                     .datum(series)
//                     .attr('fill', 'none')
//                     .attr('stroke', color(series.key))
//                     .attr('stroke-width', 2)
//                     .attr('d', line);
//             });
//         } else {
//             keys.forEach(key => {
//                 const lineData = rawData.map(d => ({ name: d[xFieldName], value: d[key] }));
//                 const singleLine = d3.line()
//                     .x(d => x(d.name))
//                     .y(d => y(d.value));

//                 if (smoothLine) singleLine.curve(d3.curveMonotoneX);

//                 chart.append('path')
//                     .datum(lineData)
//                     .attr('fill', 'none')
//                     .attr('stroke', color(key))
//                     .attr('stroke-width', 2)
//                     .attr('d', singleLine);
//             });
//         }

//         // Axes
//         chart.append('g')
//             .attr('transform', `translate(0,${chartHeight})`)
//             .call(d3.axisBottom(x));

//         chart.append('g').call(d3.axisLeft(y));

//         // === Dots for all points ===
//         if (stacked) {
//             // In stacked mode, use stackedData
//             stackedData.forEach((series, i) => {
//                 chart.selectAll(`.dot-stacked-${series.key}`)
//                     .data(series)
//                     .enter()
//                     .append('circle')
//                     .attr('cx', (d, i) => x(rawData[i][xFieldName]))
//                     .attr('cy', d => y(d[1]))
//                     .attr('r', 4)
//                     .attr('stroke', color(series.key))
//                     .attr('fill', '#FFFFFF')
//                     .style('cursor', 'pointer')
//                     .on('mouseover', (event, d) => {
//                         const value = d[1] - d[0];
//                         const rawDatum = rawData[i]; // Use loop index if d.index doesn't exist
//                         const tooltipContent = tooltipRenderer?.({ key: series.key, value }, rawDatum, xFieldName);

//                         d3.select(event.target).attr('fill', color(series.key));
//                         if (tooltipRef.current) {
//                             const el = tooltipRef.current;
//                             el.style.opacity = 1;
//                             const { left, top } = containerRef.current.getBoundingClientRect();
//                             el.style.left = `${event.pageX - left + 10}px`;
//                             el.style.top = `${event.clientY - top - 20}px`;

//                             if (React.isValidElement(tooltipContent)) {
//                                 if (!rootRef.current) rootRef.current = ReactDOM.createRoot(el);
//                                 rootRef.current.render(tooltipContent);
//                             } else {
//                                 el.innerHTML = tooltipContent;
//                             }
//                         }
//                     })
//                     .on('mouseout', (event) => {
//                         if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
//                         d3.select(event.target).attr('fill', '#FFFFFF');
//                     });
//             });
//         } else {
//             // In non-stacked mode, use rawData
//             keys.forEach((key) => {
//                 chart.selectAll(`.dot-${key}`)
//                     .data(rawData)
//                     .enter()
//                     .append('circle')
//                     .attr('cx', d => x(d[xFieldName]))
//                     .attr('cy', d => y(d[key]))
//                     .attr('r', 4)
//                     .attr('stroke', color(key))
//                     .attr('fill', '#FFFFFF')
//                     .style('cursor', 'pointer')
//                     .on('mouseover', (event, d) => {
//                         const value = d[key];
//                         const tooltipContent = tooltipRenderer?.({ key, value }, d, xFieldName);

//                         d3.select(event.target).attr('fill', color(key));
//                         if (tooltipRef.current) {
//                             const el = tooltipRef.current;
//                             el.style.opacity = 1;
//                             const { left, top } = containerRef.current.getBoundingClientRect();
//                             el.style.left = `${event.pageX - left + 10}px`;
//                             el.style.top = `${event.clientY - top - 20}px`;

//                             if (React.isValidElement(tooltipContent)) {
//                                 if (!rootRef.current) rootRef.current = ReactDOM.createRoot(el);
//                                 rootRef.current.render(tooltipContent);
//                             } else {
//                                 el.innerHTML = tooltipContent;
//                             }
//                         }
//                     })
//                     .on('mouseout', (event) => {
//                         if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
//                         d3.select(event.target).attr('fill', '#FFFFFF');
//                     });
//             });
//         }


//         // Legend
//         if (showLegend) {
//             const legend = svg.append('g')
//                 .attr('transform', `translate(${width - margin.right - 100}, ${margin.top})`);
//             keys.forEach((key, i) => {
//                 const row = legend.append('g').attr('transform', `translate(0, ${i * 20})`);
//                 row.append('rect').attr('width', 12).attr('height', 12).attr('fill', color(key));
//                 row.append('text').attr('x', 18).attr('y', 10).text(key).style('font-size', '12px');
//             });
//         }

//     }, [dimensions, rawData, xFieldName, stacked]);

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

// export default LineChart;


import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import ReactDOM from 'react-dom/client';

const LineChart = ({
    rawData = [],
    xFieldName,
    margin = { top: 20, right: 30, bottom: 40, left: 60 },
    showGridX = true,
    showGridY = true,
    showLegend = true,
    colorScheme = {},
    tooltipRenderer = null,
    smoothLine = false,
    stacked = false,
    stackType = 'normal' // 'normal' or 'percent' (100% stacked)
}) => {
    const containerRef = useRef();
    const svgRef = useRef();
    const tooltipRef = useRef();
    const rootRef = useRef();
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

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

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        const keys = Object.keys(rawData[0]).filter(k => k !== xFieldName);

        const color = d3.scaleOrdinal()
            .domain(keys)
            .range(keys.map(k => colorScheme[k] || d3.schemeTableau10[keys.indexOf(k) % 10]));

        const x = d3.scalePoint()
            .domain(rawData.map(d => d[xFieldName]))
            .range([0, chartWidth]);

        // Choose stacking offset based on stackType
        const stack = d3.stack()
            .keys(keys)
            .order(d3.stackOrderNone)
            .offset(stackType === 'percent' ? d3.stackOffsetExpand : d3.stackOffsetNone);

        const stackedData = stack(rawData);

        const yMax = stacked
            ? (stackType === 'percent'
                ? 1
                : d3.max(stackedData[stackedData.length - 1], d => d[1]))
            : d3.max(rawData, d => d3.max(keys, key => d[key]));

        const y = d3.scaleLinear()
            .domain([0, yMax])
            .nice()
            .range([chartHeight, 0]);


        const chart = svg
            .attr('width', width)
            .attr('height', height)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Grid
        if (showGridY) {
            chart.append('g')
                .call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat(''))
                .attr('stroke-opacity', 0.1)
                .attr('stroke-dasharray', '2,2');
        }
        if (showGridX) {
            chart.append('g')
                .attr('transform', `translate(0,${chartHeight})`)
                .call(d3.axisBottom(x).tickSize(-chartHeight).tickFormat(''))
                .attr('stroke-opacity', 0.1)
                .attr('stroke-dasharray', '2,2');
        }

        // Line generator
        const line = d3.line()
            .x((d, i) => x(rawData[i][xFieldName]))
            .y(d => y(d[1]));

        if (smoothLine) line.curve(d3.curveMonotoneX);

        // Draw lines
        if (stacked) {
            stackedData.forEach(series => {
                chart.append('path')
                    .datum(series)
                    .attr('fill', 'none')
                    .attr('stroke', color(series.key))
                    .attr('stroke-width', 2)
                    .attr('d', line);
            });
        } else {
            keys.forEach(key => {
                const lineData = rawData.map(d => ({ name: d[xFieldName], value: d[key] }));
                const singleLine = d3.line()
                    .x(d => x(d.name))
                    .y(d => y(d.value));

                if (smoothLine) singleLine.curve(d3.curveMonotoneX);

                chart.append('path')
                    .datum(lineData)
                    .attr('fill', 'none')
                    .attr('stroke', color(key))
                    .attr('stroke-width', 2)
                    .attr('d', singleLine);
            });
        }

        // Axes
        // chart.append('g')
        //     .attr('transform', `translate(0,${chartHeight})`)
        //     .call(d3.axisBottom(x));

        // chart.append('g').call(d3.axisLeft(y).ticks(5).tickFormat(d => {
        //     if (stacked && stackType === 'percent') return `${(d * 100).toFixed(0)}%`;
        //     return d;
        // }));

        // X Axis with conditional label skipping
        const labelWidth = 100; // Estimated width of each label
        const maxLabels = Math.floor(chartWidth / labelWidth);
        const xTicks = rawData.map(d => d.name);
        const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

        chart.append('g')
            .attr('transform', `translate(0,${chartHeight})`)
            .attr('class', 'x-axis')
            .call(d3.axisBottom(x).tickValues(ticksToShow))
            .selectAll('text')
            .style('font-size', '12px')
            .style('fill', 'black');

        // Y Axis
        chart.append('g')
            .attr('class', 'y-axis')
            .call(d3.axisLeft(y))
            .selectAll('text')
            .style('font-size', '12px')
            .style('fill', 'black');


        // Dots for all points
        if (stacked) {
            stackedData.forEach(series => {
                chart.selectAll(`.dot-stacked-${series.key}`)
                    .data(series)
                    .enter()
                    .append('circle')
                    .attr('cx', (d, i) => x(rawData[i][xFieldName]))
                    .attr('cy', d => y(d[1]))
                    .attr('r', 4)
                    .attr('stroke', color(series.key))
                    .attr('fill', '#FFFFFF')
                    .style('cursor', 'pointer')
                    .on('mouseover', (event, d) => {
                        const value = stackType === 'percent'
                            ? (d[1] - d[0]) * 100
                            : d[1] - d[0];

                        const rawDatum = rawData[series.indexOf ? series.indexOf(d) : 0]; // fallback index 0
                        const tooltipContent = tooltipRenderer?.({ key: series.key, value }, rawDatum, xFieldName)
                            ?? `${series.key}: ${stackType === 'percent' ? value.toFixed(2) + '%' : value}`;

                        d3.select(event.target).attr('fill', color(series.key));
                        if (tooltipRef.current) {
                            const el = tooltipRef.current;
                            el.style.opacity = 1;
                            const { left, top } = containerRef.current.getBoundingClientRect();
                            el.style.left = `${event.pageX - left + 10}px`;
                            el.style.top = `${event.clientY - top - 20}px`;

                            if (React.isValidElement(tooltipContent)) {
                                if (!rootRef.current) rootRef.current = ReactDOM.createRoot(el);
                                rootRef.current.render(tooltipContent);
                            } else {
                                el.innerHTML = tooltipContent;
                            }
                        }
                    })
                    .on('mouseout', (event) => {
                        if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
                        d3.select(event.target).attr('fill', '#FFFFFF');
                    });
            });
        } else {
            keys.forEach(key => {
                chart.selectAll(`.dot-${key}`)
                    .data(rawData)
                    .enter()
                    .append('circle')
                    .attr('cx', d => x(d[xFieldName]))
                    .attr('cy', d => y(d[key]))
                    .attr('r', 4)
                    .attr('stroke', color(key))
                    .attr('fill', '#FFFFFF')
                    .style('cursor', 'pointer')
                    .on('mouseover', (event, d) => {
                        const value = d[key];
                        const tooltipContent = tooltipRenderer?.({ key, value }, d, xFieldName) ?? `${key}: ${value}`;

                        d3.select(event.target).attr('fill', color(key));
                        if (tooltipRef.current) {
                            const el = tooltipRef.current;
                            el.style.opacity = 1;
                            const { left, top } = containerRef.current.getBoundingClientRect();
                            el.style.left = `${event.pageX - left + 10}px`;
                            el.style.top = `${event.clientY - top - 20}px`;

                            if (React.isValidElement(tooltipContent)) {
                                if (!rootRef.current) rootRef.current = ReactDOM.createRoot(el);
                                rootRef.current.render(tooltipContent);
                            } else {
                                el.innerHTML = tooltipContent;
                            }
                        }
                    })
                    .on('mouseout', (event) => {
                        if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
                        d3.select(event.target).attr('fill', '#FFFFFF');
                    });
            });
        }

        // Legend
        if (showLegend) {
            const legend = svg.append('g')
                .attr('transform', `translate(${width - margin.right - 100}, ${margin.top})`);
            keys.forEach((key, i) => {
                const row = legend.append('g').attr('transform', `translate(0, ${i * 20})`);
                row.append('rect').attr('width', 12).attr('height', 12).attr('fill', color(key));
                row.append('text').attr('x', 18).attr('y', 10).text(key).style('font-size', '12px');
            });
        }
    }, [dimensions, rawData, xFieldName, stacked, stackType, smoothLine]);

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

export default LineChart;
