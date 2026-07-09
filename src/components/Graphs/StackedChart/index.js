import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import ReactDOM from 'react-dom/client';

const StackedBarChart = ({
    rawData = [],
    xFieldName = 'name',
    stackType = 'normal',
    showGridX = true,
    showGridY = true,
    showLegend = true,
    legendWidth = 100,
    margin = { top: 20, right: 30, bottom: 40, left: 60 },
    colorScheme = {},
    tooltipRenderer = null,
    direction = 'vertical'
}) => {
    const containerRef = useRef();
    const svgRef = useRef();
    const tooltipRef = useRef();
    const rootRef = useRef(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const resizeObserver = new ResizeObserver(entries => {
            if (!entries.length) return;
            const { width, height } = entries[0].contentRect;
            setDimensions({ width, height });
        });
        if (containerRef.current) resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    // useEffect(() => {
    //     const { width, height } = dimensions;
    //     if (width === 0 || height === 0 || rawData.length === 0) return;

    //     const svg = d3.select(svgRef.current);
    //     svg.selectAll('*').remove();

    //     const chartWidth = width - margin.left - margin.right - (showLegend ? legendWidth : 0);
    //     const chartHeight = height - margin.top - margin.bottom;

    //     svg
    //         .attr('width', width)
    //         .attr('height', height)
    //         .attr('viewBox', `0 0 ${width} ${height}`)
    //         .attr('preserveAspectRatio', 'xMidYMid meet');

    //     const chart = svg.append('g')
    //         .attr('transform', `translate(${margin.left},${margin.top})`);

    //     const keys = Object.keys(rawData[0]).filter(key => key !== xFieldName);

    //     const color = d3.scaleOrdinal()
    //         .domain(keys)
    //         .range(keys.map(k => colorScheme[k] || d3.schemeTableau10[keys.indexOf(k) % 10]));

    //     // If percent, normalize data
    //     const data = stackType === 'percent'
    //         ? rawData.map(d => {
    //             const total = d3.sum(keys, k => d[k]);
    //             const entry = { [xFieldName]: d[xFieldName] };
    //             keys.forEach(k => {
    //                 entry[k] = total > 0 ? d[k] / total : 0;
    //             });
    //             entry.__original = d; // keep original for tooltip
    //             return entry;
    //         })
    //         : rawData;

    //     const stackedData = d3.stack().keys(keys)(data);

    //     const x = d3.scaleBand()
    //         .domain(data.map(d => d[xFieldName]))
    //         .range([0, chartWidth])
    //         .padding(0.2);

    //     const y = d3.scaleLinear()
    //         .domain([0, stackType === 'percent' ? 1 : d3.max(rawData, d => d3.sum(keys, k => d[k])) || 0])
    //         .nice()
    //         .range([chartHeight, 0]);


    //     // Grid Y
    //     if (showGridY) {
    //         chart.append('g')
    //             .attr('class', 'grid-y')
    //             .call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat(''))
    //             .attr('stroke-opacity', 0.1)
    //             .attr('stroke-dasharray', '2,2');
    //     }

    //     // Grid X
    //     if (showGridX) {
    //         chart.append('g')
    //             .attr('class', 'grid-x')
    //             .attr('transform', `translate(0,${chartHeight})`)
    //             .call(d3.axisBottom(x).tickSize(-chartHeight).tickFormat(''))
    //             .attr('stroke-opacity', 0.1)
    //             .attr('stroke-dasharray', '2,2');
    //     }

    //     // Bars
    //     chart.selectAll('g.layer')
    //         .data(stackedData)
    //         .join('g')
    //         .attr('fill', d => color(d.key))
    //         .selectAll('rect')
    //         .data(d => d.map(item => ({
    //             key: d.key,
    //             xVal: item.data[xFieldName],
    //             value: stackType === 'percent'
    //                 ? item[1] - item[0]
    //                 : item.data.__original
    //                     ? item.data.__original[d.key]
    //                     : item.data[d.key],
    //             percent: item[1] - item[0],
    //             group: item.data.__original || item.data,
    //             y0: item[0],
    //             y1: item[1],
    //         })))
    //         .join('rect')
    //         .attr('x', d => x(d.xVal))
    //         .attr('y', d => y(d.y1))
    //         .attr('height', d => y(d.y0) - y(d.y1))
    //         .attr('width', x.bandwidth())
    //         .on('mouseover', (event, d) => {
    //             if (!tooltipRenderer || !tooltipRef.current) return;

    //             const tooltipContent = tooltipRenderer(d, d.group, xFieldName);
    //             const containerBox = containerRef.current.getBoundingClientRect();

    //             if (React.isValidElement(tooltipContent)) {
    //                 if (!rootRef.current) {
    //                     rootRef.current = ReactDOM.createRoot(tooltipRef.current);
    //                 }
    //                 rootRef.current.render(tooltipContent);
    //             } else {
    //                 tooltipRef.current.innerHTML = tooltipContent;
    //             }

    //             tooltipRef.current.style.opacity = 1;
    //             tooltipRef.current.style.left = `${event.pageX - containerBox.left + 10}px`;
    //             tooltipRef.current.style.top = `${event.clientY - containerBox.top - 28}px`;
    //         })
    //         .on('mousemove', (event) => {
    //             const containerBox = containerRef.current.getBoundingClientRect();
    //             tooltipRef.current.style.left = `${event.pageX - containerBox.left + 10}px`;
    //             tooltipRef.current.style.top = `${event.clientY - containerBox.top - 28}px`;
    //         })
    //         .on('mouseout', () => {
    //             tooltipRef.current.style.opacity = 0;
    //         });

    //     // X Axis
    //     // chart.append('g')
    //     //     .attr('transform', `translate(0,${chartHeight})`)
    //     //     .call(d3.axisBottom(x));

    //     // // Y Axis
    //     // chart.append('g')
    //     //     .call(d3.axisLeft(y).ticks(stackType === 'percent' ? 5 : undefined)
    //     //         .tickFormat(stackType === 'percent' ? d3.format('.0%') : undefined));

    //     // X Axis with conditional label skipping
    //     const labelWidth = 100; // Estimated width of each label
    //     const maxLabels = Math.floor(chartWidth / labelWidth);
    //     const xTicks = rawData.map(d => d.name);
    //     const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

    //     chart.append('g')
    //         .attr('transform', `translate(0,${chartHeight})`)
    //         .attr('class', 'x-axis')
    //         .call(d3.axisBottom(x).tickValues(ticksToShow))
    //         .selectAll('text')
    //         .style('font-size', '12px')
    //         .style('fill', 'black');

    //     // Y Axis
    //     // chart.append('g')
    //     //     .attr('class', 'y-axis')
    //     //     .call(d3.axisLeft(y))
    //     //     .selectAll('text')
    //     //     .style('font-size', '12px')
    //     //     .style('fill', 'black');
    //     chart.append('g')
    //         .attr('class', 'y-axis')
    //         .call(
    //             d3.axisLeft(y)
    //                 .ticks(stackType === 'percent' ? 10 : undefined)
    //                 .tickFormat(stackType === 'percent' ? d3.format('.0%') : undefined)
    //         )
    //         .selectAll('text')
    //         .style('font-size', '12px')
    //         .style('fill', 'black');



    //     // Legend
    //     if (showLegend) {
    //         const legend = svg.append('g')
    //             .attr('transform', `translate(${width - legendWidth + 10},${margin.top})`);

    //         keys.forEach((key, i) => {
    //             const row = legend.append('g')
    //                 .attr('transform', `translate(0, ${i * 20})`);

    //             row.append('rect')
    //                 .attr('width', 12)
    //                 .attr('height', 12)
    //                 .attr('fill', color(key));

    //             row.append('text')
    //                 .attr('x', 18)
    //                 .attr('y', 10)
    //                 .attr('font-size', '12px')
    //                 .attr('fill', '#333')
    //                 .text(key);
    //         });
    //     }
    // }, [rawData, dimensions, stackType]);

    useEffect(() => {
        const { width, height } = dimensions;
        if (width === 0 || height === 0 || rawData.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const chartWidth = width - margin.left - margin.right - (showLegend ? legendWidth : 0);
        const chartHeight = height - margin.top - margin.bottom;

        svg
            .attr('width', width)
            .attr('height', height)
            .attr('viewBox', `0 0 ${width} ${height}`)
            .attr('preserveAspectRatio', 'xMidYMid meet');

        const chart = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        const keys = Object.keys(rawData[0]).filter(key => key !== xFieldName);

        const color = d3.scaleOrdinal()
            .domain(keys)
            .range(keys.map(k => colorScheme[k] || d3.schemeTableau10[keys.indexOf(k) % 10]));

        const data = stackType === 'percent'
            ? rawData.map(d => {
                const total = d3.sum(keys, k => d[k]);
                const entry = { [xFieldName]: d[xFieldName] };
                keys.forEach(k => {
                    entry[k] = total > 0 ? d[k] / total : 0;
                });
                entry.__original = d;
                return entry;
            })
            : rawData;

        const stackedData = d3.stack().keys(keys)(data);

        const isVertical = direction === 'vertical';

        const x = isVertical
            ? d3.scaleBand()
                .domain(data.map(d => d[xFieldName]))
                .range([0, chartWidth])
                .padding(0.2)
            : d3.scaleLinear()
                .domain([0, stackType === 'percent' ? 1 : d3.max(rawData, d => d3.sum(keys, k => d[k])) || 0])
                .nice()
                .range([0, chartWidth]);

        const y = isVertical
            ? d3.scaleLinear()
                .domain([0, stackType === 'percent' ? 1 : d3.max(rawData, d => d3.sum(keys, k => d[k])) || 0])
                .nice()
                .range([chartHeight, 0])
            : d3.scaleBand()
                .domain(data.map(d => d[xFieldName]))
                .range([0, chartHeight])
                .padding(0.2);


        if (showGridY && !isVertical) {
            chart.append('g')
                .call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat(''))
                .attr('stroke-opacity', 0.1)
                .attr('stroke-dasharray', '2,2');
        }

        if (showGridX && !isVertical) {
            chart.append('g')
                .attr('transform', `translate(0, ${chartHeight})`)
                .call(d3.axisBottom(x).tickSize(-chartHeight).tickFormat(''))
                .attr('stroke-opacity', 0.1)
                .attr('stroke-dasharray', '2,2');
        }

        // Bars
        chart.selectAll('g.layer')
            .data(stackedData)
            .join('g')
            .attr('fill', d => color(d.key))
            .selectAll('rect')
            .data(d => d.map(item => ({
                key: d.key,
                xVal: item.data[xFieldName],
                value: stackType === 'percent'
                    ? item[1] - item[0]
                    : item.data.__original
                        ? item.data.__original[d.key]
                        : item.data[d.key],
                percent: item[1] - item[0],
                group: item.data.__original || item.data,
                y0: item[0],
                y1: item[1],
            })))
            .join('rect')
            .attr('x', d => isVertical ? x(d.xVal) : x(d.y0))
            .attr('y', d => isVertical ? y(d.y1) : y(d.xVal))
            .attr('width', d => isVertical ? x.bandwidth() : x(d.y1) - x(d.y0))
            .attr('height', d => isVertical ? y(d.y0) - y(d.y1) : y.bandwidth())
            .on('mouseover', (event, d) => {
                if (!tooltipRenderer || !tooltipRef.current) return;
                const tooltipContent = tooltipRenderer(d, d.group, xFieldName);
                const containerBox = containerRef.current.getBoundingClientRect();

                if (React.isValidElement(tooltipContent)) {
                    if (!rootRef.current) {
                        rootRef.current = ReactDOM.createRoot(tooltipRef.current);
                    }
                    rootRef.current.render(tooltipContent);
                } else {
                    tooltipRef.current.innerHTML = tooltipContent;
                }

                tooltipRef.current.style.opacity = 1;
                tooltipRef.current.style.left = `${event.pageX - containerBox.left + 10}px`;
                tooltipRef.current.style.top = `${event.clientY - containerBox.top - 28}px`;
            })
            .on('mousemove', (event) => {
                const containerBox = containerRef.current.getBoundingClientRect();
                tooltipRef.current.style.left = `${event.pageX - containerBox.left + 10}px`;
                tooltipRef.current.style.top = `${event.clientY - containerBox.top - 28}px`;
            })
            .on('mouseout', () => {
                tooltipRef.current.style.opacity = 0;
            });

        // X Axis (bottom for vertical, top for horizontal)
        if (isVertical) {
            const labelWidth = 100;
            const maxLabels = Math.floor(chartWidth / labelWidth);
            const xTicks = rawData.map(d => d.name);
            const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

            chart.append('g')
                .attr('transform', `translate(0,${chartHeight})`)
                .call(d3.axisBottom(x).tickValues(ticksToShow))
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');
        } else {
            const ticks = x.ticks(stackType === 'percent' ? 10 : 20); // generate tick values
            const labelWidth = 100;
            const maxLabels = Math.floor(chartWidth / labelWidth);
            const step = Math.ceil(ticks.length / maxLabels);
            const ticksToShow = ticks.filter((_, i) => i % step === 0);

            chart.append('g')
                .attr('transform', `translate(0, ${chartHeight})`)
                .call(
                    d3.axisBottom(x)
                        .tickValues(ticksToShow)
                        .tickFormat(stackType === 'percent' ? d3.format('.0%') : undefined)
                )
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');
        }

        // Y Axis (left for vertical, right for horizontal)
        if (isVertical) {
            chart.append('g')
                .call(
                    d3.axisLeft(y)
                        .ticks(stackType === 'percent' ? 10 : undefined)
                        .tickFormat(stackType === 'percent' ? d3.format('.0%') : undefined)
                )
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');
        } else {
            chart.append('g')
                .call(d3.axisLeft(y))
                .selectAll('text')
                .style('font-size', '12px')
                .style('fill', 'black');
        }

        // Legend
        if (showLegend) {
            const legend = svg.append('g')
                .attr('transform', `translate(${width - legendWidth + 10},${margin.top})`);

            keys.forEach((key, i) => {
                const row = legend.append('g')
                    .attr('transform', `translate(0, ${i * 20})`);

                row.append('rect')
                    .attr('width', 12)
                    .attr('height', 12)
                    .attr('fill', color(key));

                row.append('text')
                    .attr('x', 18)
                    .attr('y', 10)
                    .attr('font-size', '12px')
                    .attr('fill', '#333')
                    .text(key);
            });
        }
    }, [rawData, dimensions, stackType, direction]);





    return (
        <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
            <svg ref={svgRef} style={{ width: '100%', height: '100%', display: 'block' }} />
            <div
                ref={tooltipRef}
                style={{
                    position: 'absolute',
                    pointerEvents: 'none',
                    zIndex: 10
                }}
            />
        </div>
    );
};

export default StackedBarChart;
