
import { IconButton } from '@mui/material';
import ColorizeIcon from '@mui/icons-material/Colorize';
import React, { useState, useRef } from 'react'
import html2canvas from 'html2canvas';
import { createPortal } from 'react-dom';


export const WebColorPicker = ({ setColor, setShowPicker }) => {
	const canvasRef = useRef(null);
	const ctxRef = useRef(null);
	const pickingRef = useRef(false);

	const [previewColor, setPreviewColor] = useState('');
	const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
	const [showPreview, setShowPreview] = useState(false);
	const [disable, setDisable] = useState(false)

	const handlePickColor = async () => {
		setDisable(true)
		const canvas = await html2canvas(document.body, {
			useCORS: true,
			allowTaint: true,
			logging: false,
		});

		const hiddenCanvas = canvasRef.current;
		hiddenCanvas.width = canvas.width;
		hiddenCanvas.height = canvas.height;

		const ctx = hiddenCanvas.getContext('2d');
		ctx.drawImage(canvas, 0, 0);
		ctxRef.current = ctx;

		pickingRef.current = true;
		setShowPreview(true);
		document.body.classList.add('no-hover');
		document.body.style.cursor = 'crosshair';

		document.addEventListener('mousemove', handleMouseMove, true);
		document.addEventListener('click', handleCanvasClick, true);
	};

	const handleMouseMove = (e) => {
		if (!pickingRef.current || !ctxRef.current) return;

		const x = e.clientX;
		const y = e.clientY;
		setMousePos({ x: x, y: y });

		const pixel = ctxRef.current.getImageData(x, y, 1, 1).data;
		const r = pixel[0];
		const g = pixel[1];
		const b = pixel[2];
		const a = pixel[3] / 255;

		// const rgba = `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;

		const hexvalue = rgbaToHex(r, g, b, a)
		setPreviewColor(hexvalue);
	};

	const handleCanvasClick = (e) => {
		setDisable(false)
		if (!pickingRef.current || !ctxRef.current) return;

		e.preventDefault();
		e.stopImmediatePropagation();

		const x = e.clientX;
		const y = e.clientY;

		const pixel = ctxRef.current.getImageData(x, y, 1, 1).data;
		const r = pixel[0];
		const g = pixel[1];
		const b = pixel[2];
		const a = pixel[3] / 255;

		const hexvalue = rgbaToHex(r, g, b, a);

		setColor(hexvalue);
		setShowPicker(null)
		cleanup();
	};

	const cleanup = () => {
		pickingRef.current = false;
		setPreviewColor('')
		setShowPreview(false);
		document.body.style.cursor = 'default';
		document.body.classList.remove('no-hover');

		document.removeEventListener('mousemove', handleMouseMove, true);
		document.removeEventListener('click', handleCanvasClick, true);
	};

	const rgbaToHex = (r, g, b, a) =>
		'#' +
		[r, g, b, Math.round(a * 255)].map(x =>
			x.toString(16).padStart(2, '0')).join('');

	return (
		<>
			<IconButton onClick={handlePickColor} disabled={disable} >
				<ColorizeIcon />
			</IconButton>

			{/* Hidden canvas */}
			<canvas ref={canvasRef} style={{ display: 'none' }} />

			{showPreview && createPortal(
				<div
					style={{
						position: 'fixed',
						left: mousePos.x,
						top: mousePos.y,
						width: 50,
						height: 50,
						borderRadius: '50%',
						backgroundColor: previewColor,
						border: '2px solid #000',
						pointerEvents: 'none',
						zIndex: 2147483647,
					}}
				/>,
				document.body
			)}
		</>
	);
};

