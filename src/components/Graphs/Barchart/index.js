import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import * as d3 from 'd3';
import useDebounce from '../Hooks/useDebounce';

const BarChart = ({
    rawData = [],
    xFieldName,
    direction = 'vertical',
    barRadius = 0,
    barWidth = null,
    barGap = 0.05,
    groupGap = 0.2,
    showGridX = true,
    showGridY = true,
    showLegend = true,
    legendWidth = 100,
    margin = { top: 20, right: 30, bottom: 40, left: 60 },
    colorScheme = {},
    tooltipRenderer = null,
    onBarScroll = null

}) => {
    const containerRef = useRef();
    const svgRef = useRef();
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const [legend, setLegend] = useState([])

    // Resize observer for responsiveness
    useEffect(() => {
        const resizeObserver = new ResizeObserver(entries => {
            if (!entries || entries.length === 0) return;
            const { width, height } = entries[0].contentRect;
            setDimensions({ width, height });
        });
        if (containerRef.current) resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    // // Data transformation
    const transformed = rawData.map(entry => ({
        name: entry[xFieldName],
        series: Object.entries(entry)
            .filter(([key]) => key !== xFieldName)
            .map(([key, value]) => ({ key, value }))
    }));


    const tooltipRef = useRef()
    const tooltipEl = tooltipRef.current;
    const rootRef = useRef(null);

    const [zoomHistory, setZoomHistory] = useState(['all'])

    const debouncedOnBarScroll = useDebounce((event, month) => {
        if (typeof onBarScroll === 'function') {

            const deltaY = event.deltaY;
            if (deltaY < 0) {
                onBarScroll(month);
                setZoomHistory(prev => {
                    if (!prev.includes(month)) {
                        return [...prev, month];
                    }
                    return prev;
                });
            } else {
                setZoomHistory(prev => {
                    if (prev.length <= 1) return prev;
                    const newHistory = [...prev];
                    newHistory.pop();
                    const previousMonth = newHistory[newHistory.length - 1];
                    if (previousMonth) {
                        onBarScroll(previousMonth);
                    }
                    return newHistory;
                });
            }
        }
    }, 300);


    // useEffect(() => {
    //     const { width, height } = dimensions;
    //     if (width === 0 || height === 0 || transformed.length === 0) return;

    //     const chartWidth = width - margin.left - margin.right;
    //     const chartHeight = height - margin.top - margin.bottom;

    //     const svg = d3.select(svgRef.current);
    //     svg.selectAll('*').remove();

    //     svg.attr('width', width)
    //         .attr('height', height)
    //         .attr('viewBox', `0 0 ${width} ${height}`)
    //         .attr('preserveAspectRatio', 'xMidYMid meet');

    //     const chart = svg.append('g')
    //         .attr('transform', `translate(${margin.left},${margin.top})`);

    //     const subLabels = transformed[0]?.series.map(s => s.key) || [];

    //     const color = d3.scaleOrdinal()
    //         .domain(subLabels)
    //         .range(subLabels.map(key => colorScheme[key] || d3.schemeTableau10[subLabels.indexOf(key) % 10]));

    //     const x0 = d3.scaleBand()
    //         .domain(transformed.map(d => d.name))
    //         .range([0, chartWidth])
    //         .padding(groupGap);

    //     let x1;
    //     if (barWidth) {
    //         const groupWidth = barWidth * subLabels.length + barGap * (subLabels.length - 1) * barWidth;
    //         x1 = d3.scaleBand()
    //             .domain(subLabels)
    //             .range([0, groupWidth])
    //             .paddingInner(barGap);
    //     } else {
    //         x1 = d3.scaleBand()
    //             .domain(subLabels)
    //             .range([0, x0.bandwidth()])
    //             .padding(barGap);
    //     }

    //     const y = d3.scaleLinear()
    //         .domain([0, d3.max(transformed, d => d3.max(d.series, s => s.value))])
    //         .nice()
    //         .range([chartHeight, 0]);

    //     // Horizontal grid lines (from Y axis)
    //     if (showGridY) {
    //         chart.append('g')
    //             .attr('class', 'grid-y')
    //             .call(d3.axisLeft(y)
    //                 .tickSize(-chartWidth)
    //                 .tickFormat(''))
    //             .attr('stroke-opacity', 0.1)
    //             .attr('stroke-dasharray', '2,2');
    //     }

    //     // Vertical grid lines (from X axis)
    //     if (showGridX) {
    //         chart.append('g')
    //             .attr('class', 'grid-x')
    //             .attr('transform', `translate(0,${chartHeight})`)
    //             .call(d3.axisBottom(x0)
    //                 .tickSize(-chartHeight)
    //                 .tickFormat(''))
    //             .attr('stroke-opacity', 0.1)
    //             .attr('stroke-dasharray', '2,2');
    //     }

    //     // Draw bars
    //     chart.selectAll('g.bar-group')
    //         .data(transformed)
    //         .join('g')
    //         .attr('class', 'bar-group')
    //         .attr('transform', d => {
    //             const xGroup = x0(d.name);
    //             const offset = barWidth ? (x0.bandwidth() - x1.range()[1]) / 2 : 0;
    //             return `translate(${xGroup + offset},0)`;
    //         })
    //         .selectAll('rect')
    //         .data(d => d.series.map(s => ({ ...s, category: d.name })))
    //         .join('rect')

    //         .attr('x', d => x1(d.key))
    //         .attr('y', d => y(d.value))
    //         .attr('width', barWidth || x1.bandwidth())
    //         .attr('height', d => chartHeight - y(d.value))
    //         .attr('fill', d => color(d.key))
    //         .attr('rx', barRadius);

    //     chart.selectAll('rect')
    //         .on('mouseover', (event, d) => {
    //             if (!tooltipRenderer || !tooltipEl) return;

    //             const groupData = transformed.find(group => group.name === d.category);
    //             const data = groupData.series.reduce((acc, series) => {
    //                 acc[series.key] = series.value;
    //                 return acc;
    //             }, {});

    //             data.name = groupData.name;
    //             const containerBox = containerRef.current.getBoundingClientRect();
    //             const tooltipContent = tooltipRenderer(d, data, xFieldName);

    //             // If React Element
    //             if (React.isValidElement(tooltipContent)) {
    //                 if (!rootRef.current) {
    //                     rootRef.current = ReactDOM.createRoot(tooltipEl);
    //                 }
    //                 rootRef.current.render(tooltipContent);
    //             } else {
    //                 tooltipEl.innerHTML = tooltipContent; // raw string
    //             }

    //             tooltipEl.style.opacity = 1;
    //             tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
    //             tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
    //         })
    //         .on('mousemove', (event) => {
    //             const containerBox = containerRef.current.getBoundingClientRect();
    //             tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
    //             tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
    //         })
    //         .on('mouseout', () => {
    //             tooltipEl.style.opacity = 0;
    //             tooltipEl.style.left = 0;
    //             tooltipEl.style.top = 0;
    //         })
    //         .on('wheel', (event, d) => {
    //             event.preventDefault();
    //             debouncedOnBarScroll(event, d.category);

    //         }, { passive: false });



    //     // // X Axis
    //     // chart.append('g')
    //     //     .attr('transform', `translate(0,${chartHeight})`)
    //     //     .attr('class', 'x-axis')
    //     //     .call(d3.axisBottom(x0))
    //     //     .selectAll('text')
    //     //     .style('font-size', '12px')
    //     //     .style('fill', 'black');

    //     const labelWidth = 120;
    //     const maxLabels = Math.floor(chartWidth / labelWidth);
    //     const xTicks = transformed.map(d => d.name);
    //     const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

    //     chart.append('g')
    //         .attr('transform', `translate(0,${chartHeight})`)
    //         .attr('class', 'x-axis')
    //         .call(d3.axisBottom(x0).tickValues(ticksToShow))
    //         .selectAll('text')
    //         .style('font-size', '12px')
    //         .style('fill', 'black');

    //     // Y Axis
    //     chart.append('g')
    //         .attr('class', 'y-axis')
    //         .call(d3.axisLeft(y))
    //         .selectAll('text')
    //         .style('font-size', '12px')
    //         .style('fill', 'black');

    //     // Legend
    //     if (showLegend) {
    //         // const legend = svg.append('g')
    //         //     .attr('transform', `translate(${width - legendWidth + 10},${margin.top})`);

    //         // subLabels.forEach((key, i) => {
    //         //     const legendRow = legend.append('g')
    //         //         .attr('transform', `translate(0, ${i * 20})`);

    //         //     legendRow.append('rect')
    //         //         .attr('width', 12)
    //         //         .attr('height', 12)
    //         //         .attr('fill', color(key))
    //         //         .attr('rx', 2).attr('ry', 2);

    //         //     legendRow.append('text')
    //         //         .attr('x', 18)
    //         //         .attr('y', 10)
    //         //         .attr('font-size', '12px')
    //         //         .attr('fill', '#333')
    //         //         .text(key);
    //         // });
    //         setLegend(subLabels)
    //     }

    // }, [dimensions, rawData, xFieldName, barWidth, barRadius, barGap, groupGap, showGridX, showGridY, showLegend, legendWidth]);

    useEffect(() => {
        const { width, height } = dimensions;
        if (width === 0 || height === 0 || transformed.length === 0) return;

        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        svg.attr('width', width)
            .attr('height', height)
            .attr('viewBox', `0 0 ${width} ${height}`)
            .attr('preserveAspectRatio', 'xMidYMid meet');

        const chart = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        const subLabels = transformed[0]?.series.map(s => s.key) || [];

        const color = d3.scaleOrdinal()
            .domain(subLabels)
            .range(subLabels.map(key => colorScheme[key] || d3.schemeTableau10[subLabels.indexOf(key) % 10]));

        if (direction === 'vertical') {
            // === Vertical Rendering ===
            const x0 = d3.scaleBand()
                .domain(transformed.map(d => d.name))
                .range([0, chartWidth])
                .padding(groupGap);

            const x1 = d3.scaleBand()
                .domain(subLabels)
                .range([0, x0.bandwidth()])
                .padding(barGap);

            const y = d3.scaleLinear()
                .domain([0, d3.max(transformed, d => d3.max(d.series, s => s.value))])
                .nice()
                .range([chartHeight, 0]);

            if (showGridY) {
                chart.append('g')
                    .call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat(''))
                    .attr('stroke-opacity', 0.1)
                    .attr('stroke-dasharray', '2,2');
            }

            if (showGridX) {
                chart.append('g')
                    .attr('transform', `translate(0,${chartHeight})`)
                    .call(d3.axisBottom(x0).tickSize(-chartHeight).tickFormat(''))
                    .attr('stroke-opacity', 0.1)
                    .attr('stroke-dasharray', '2,2');
            }

            chart.selectAll('g.bar-group')
                .data(transformed)
                .join('g')
                .attr('class', 'bar-group')
                .attr('transform', d => `translate(${x0(d.name)},0)`)
                .selectAll('rect')
                .data(d => d.series.map(s => ({ ...s, category: d.name })))
                .join('rect')
                .attr('x', d => x1(d.key))
                .attr('y', d => y(d.value))
                .attr('width', barWidth || x1.bandwidth())
                .attr('height', d => chartHeight - y(d.value))
                .attr('fill', d => color(d.key))
                .attr('rx', barRadius);

            chart.selectAll('rect')
                .on('mouseover', (event, d) => {
                    if (!tooltipRenderer || !tooltipEl) return;

                    const groupData = transformed.find(group => group.name === d.category);
                    const data = groupData.series.reduce((acc, series) => {
                        acc[series.key] = series.value;
                        return acc;
                    }, {});

                    data.name = groupData.name;
                    const containerBox = containerRef.current.getBoundingClientRect();
                    const tooltipContent = tooltipRenderer(d, data, xFieldName);

                    // If React Element
                    if (React.isValidElement(tooltipContent)) {
                        if (!rootRef.current) {
                            rootRef.current = ReactDOM.createRoot(tooltipEl);
                        }
                        rootRef.current.render(tooltipContent);
                    } else {
                        tooltipEl.innerHTML = tooltipContent; // raw string
                    }

                    tooltipEl.style.opacity = 1;
                    tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
                    tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
                })
                .on('mousemove', (event) => {
                    const containerBox = containerRef.current.getBoundingClientRect();
                    tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
                    tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
                })
                .on('mouseout', () => {
                    tooltipEl.style.opacity = 0;
                    tooltipEl.style.left = 0;
                    tooltipEl.style.top = 0;
                })
                .on('wheel', (event, d) => {
                    event.preventDefault();
                    debouncedOnBarScroll(event, d.category);

                }, { passive: false });

            const labelWidth = 120;
            const maxLabels = Math.floor(chartWidth / labelWidth);
            const xTicks = transformed.map(d => d.name);
            const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

            chart.append('g')
                .attr('transform', `translate(0,${chartHeight})`)
                .attr('class', 'x-axis')
                .call(d3.axisBottom(x0).tickValues(ticksToShow))
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black')
                .attr('text-anchor', 'middle')
                .attr('transform', 'rotate(0)');


            chart.append('g')
                .call(d3.axisLeft(y))
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');

        } else {
            // === Horizontal Rendering ===
            const y0 = d3.scaleBand()
                .domain(transformed.map(d => d.name))
                .range([0, chartHeight])
                .padding(groupGap);

            const y1 = d3.scaleBand()
                .domain(subLabels)
                .range([0, y0.bandwidth()])
                .padding(barGap);

            const x = d3.scaleLinear()
                .domain([0, d3.max(transformed, d => d3.max(d.series, s => s.value))])
                .nice()
                .range([0, chartWidth]);

            if (showGridX) {
                chart.append('g')
                    .attr('transform', `translate(0,${chartHeight})`)
                    .call(d3.axisBottom(x).tickSize(-chartHeight).tickFormat(''))
                    .attr('stroke-opacity', 0.1)
                    .attr('stroke-dasharray', '2,2');
            }

            if (showGridY) {
                chart.append('g')
                    .call(d3.axisLeft(y0).tickSize(-chartWidth).tickFormat(''))
                    .attr('stroke-opacity', 0.1)
                    .attr('stroke-dasharray', '2,2');
            }

            chart.selectAll('g.bar-group')
                .data(transformed)
                .join('g')
                .attr('class', 'bar-group')
                .attr('transform', d => `translate(0,${y0(d.name)})`)
                .selectAll('rect')
                .data(d => d.series.map(s => ({ ...s, category: d.name })))
                .join('rect')
                .attr('y', d => y1(d.key))
                .attr('x', 0)
                .attr('height', barWidth || y1.bandwidth())
                .attr('width', d => x(d.value))
                .attr('fill', d => color(d.key))
                .attr('rx', barRadius);

            chart.selectAll('rect')
                .on('mouseover', (event, d) => {
                    if (!tooltipRenderer || !tooltipEl) return;

                    const groupData = transformed.find(group => group.name === d.category);
                    const data = groupData.series.reduce((acc, series) => {
                        acc[series.key] = series.value;
                        return acc;
                    }, {});

                    data.name = groupData.name;
                    const containerBox = containerRef.current.getBoundingClientRect();
                    const tooltipContent = tooltipRenderer(d, data, xFieldName);

                    // If React Element
                    if (React.isValidElement(tooltipContent)) {
                        if (!rootRef.current) {
                            rootRef.current = ReactDOM.createRoot(tooltipEl);
                        }
                        rootRef.current.render(tooltipContent);
                    } else {
                        tooltipEl.innerHTML = tooltipContent; // raw string
                    }

                    tooltipEl.style.opacity = 1;
                    tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
                    tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
                })
                .on('mousemove', (event) => {
                    const containerBox = containerRef.current.getBoundingClientRect();
                    tooltipEl.style.left = `${event.pageX - containerBox.left + 10}px`;
                    tooltipEl.style.top = `${event.clientY - containerBox.top - 28}px`;
                })
                .on('mouseout', () => {
                    tooltipEl.style.opacity = 0;
                    tooltipEl.style.left = 0;
                    tooltipEl.style.top = 0;
                })
                .on('wheel', (event, d) => {
                    event.preventDefault();
                    debouncedOnBarScroll(event, d.category);

                }, { passive: false });


            const labelWidth = 120;
            const maxLabels = Math.floor(chartWidth / labelWidth);
            const xTicks = transformed.map(d => d.series);
            const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

            chart.append('g')
                .attr('transform', `translate(0,${chartHeight})`)
                .attr('class', 'x-axis')
                .call(d3.axisBottom(x).ticks(ticksToShow.length))
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');

            chart.append('g')
                .call(d3.axisLeft(y0))
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');
        }

        // Set Legend
        if (showLegend) setLegend(subLabels);

    }, [dimensions, rawData, xFieldName, direction, barWidth, barRadius, barGap, groupGap, showGridX, showGridY, showLegend]);


    return (
        <>
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>

                <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '95%' }}>
                    <svg ref={svgRef} style={{ width: '100%', height: '100%', display: 'block' }} />
                    <div
                        ref={tooltipRef}
                        style={{
                            position: 'absolute',
                            pointerEvents: 'none',
                            zIndex: 10,
                        }}
                    />
                </div>

                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                        {legend.map((item) => (
                            <React.Fragment key={item}>
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
                                    <div style={{ height: 10, width: 10, borderRadius: '2px', backgroundColor: colorScheme[item] }} />
                                    <p>{item}</p>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default BarChart;
