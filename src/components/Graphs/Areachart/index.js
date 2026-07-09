import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import ReactDOM from 'react-dom/client';
import useDebounce from '../Hooks/useDebounce';

const AreaChart = ({
    rawData = [],
    xFieldName,
    margin = { top: 20, right: 30, bottom: 40, left: 60 },
    showGridX = true,
    showGridY = true,
    showLegend = true,
    colorScheme = {},
    tooltipRenderer = null,
    stacked = false,
    stackType = 'normal',
    onBarScroll = null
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

    useEffect(() => {
        const { width, height } = dimensions;
        if (!width || !height || !rawData.length || !xFieldName) return;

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

        // Prepare data for stacking
        let dataForStack = rawData;
        if (stacked && stackType === 'percent') {
            // Normalize raw data for percent stacking
            dataForStack = rawData.map(d => {
                const total = keys.reduce((sum, k) => sum + d[k], 0);
                const normEntry = { [xFieldName]: d[xFieldName] };
                keys.forEach(k => {
                    normEntry[k] = total ? d[k] / total : 0;
                });
                return normEntry;
            });
        }

        // Determine max Y domain
        const yMax = stacked
            ? (stackType === 'percent' ? 1 : d3.max(rawData, d => keys.reduce((sum, k) => sum + d[k], 0)))
            : d3.max(rawData, d => d3.max(keys, k => d[k]));

        const y = d3.scaleLinear()
            .domain([0, yMax])
            .nice()
            .range([chartHeight, 0]);

        const chart = svg
            .attr('width', width)
            .attr('height', height)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Draw grids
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

        if (stacked) {
            const stack = d3.stack().keys(keys);
            const stackedSeries = stack(dataForStack);

            stackedSeries.forEach(series => {
                const area = d3.area()
                    .x(d => x(d.data[xFieldName]))
                    .y0(d => y(d[0]))
                    .y1(d => y(d[1]))
                    .curve(d3.curveMonotoneX);

                chart.append('path')
                    .datum(series)
                    .attr('fill', color(series.key))
                    .attr('opacity', 0.6)
                    .attr('stroke', color(series.key))
                    .attr('stroke-width', 1.5)
                    .attr('d', area);
            });

            // Tooltip dots
            stackedSeries.forEach(series => {
                series.forEach(d => {
                    chart.append('circle')
                        .attr('cx', x(d.data[xFieldName]))
                        .attr('cy', y(d[1]))
                        .attr('r', 4)
                        .attr('stroke', color(series.key))
                        .attr('fill', '#FFFFFF')
                        .style('cursor', 'pointer')
                        .on('mouseover', (event) => {
                            d3.select(event.target).attr('fill', color(series.key));
                            const rawDatum = d.data;
                            let value = d[1] - d[0];
                            if (stackType === 'percent') {
                                value = (value * 100).toFixed(2) + '%';
                            }

                            const tooltipContent = tooltipRenderer?.(
                                { key: series.key, value },
                                rawDatum,
                                xFieldName
                            );

                            const tooltipEl = tooltipRef.current;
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
                        })
                        .on('mouseout', (event) => {
                            if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
                            d3.select(event.target).attr('fill', '#FFFFFF');
                        })
                });
            });
        } else {
            // REGULAR AREA CHART
            keys.forEach(key => {
                const area = d3.area()
                    .x(d => x(d[xFieldName]))
                    .y0(chartHeight)
                    .y1(d => y(d[key]))
                    .curve(d3.curveMonotoneX);

                chart.append('path')
                    .datum(rawData)
                    .attr('fill', color(key))
                    .attr('opacity', 0.6)
                    .attr('stroke', color(key))
                    .attr('stroke-width', 1.5)
                    .attr('d', area);

                rawData.forEach(d => {
                    chart.append('circle')
                        .attr('cx', x(d[xFieldName]))
                        .attr('cy', y(d[key]))
                        .attr('r', 4)
                        .attr('fill', '#FFFFFF')
                        .attr('stroke', color(key))
                        .style('cursor', 'pointer')
                        .on('mouseover', (event) => {
                            d3.select(event.target).attr('fill', color(key));
                            const tooltipContent = tooltipRenderer?.({ key, value: d[key] }, d, xFieldName);

                            const tooltipEl = tooltipRef.current;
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
                        })
                        .on('mouseout', () => {
                            d3.select(event.target).attr('fill', '#FFFFFF');
                            if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
                        });
                });
            });
        }

        // Axes
        // chart.append('g')
        //     .attr('transform', `translate(0,${chartHeight})`)
        //     .call(d3.axisBottom(x));

        // chart.append('g')
        //     .call(d3.axisLeft(y).ticks(5).tickFormat(stackType === 'percent' ? d3.format(".0%") : null));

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

    }, [dimensions, rawData, xFieldName, stacked, stackType, colorScheme, showGridX, showGridY, showLegend, tooltipRenderer, margin]);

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

export default AreaChart;
