function updateHuePreview(e) {
    var a = $(e).val(),
        e = $(e).attr("id").replace("cgHue", "hue") + "Preview";
    $("#" + e).css("background-color", `hsl(${a}, 100%, 50%)`);
}

function setupTabs(e) {
    e = $("#" + e);
    let a = e.find(".color-tab"),
        t = e.parent().find(".color-content");
    a.on("click", function() {
        let e = $(this).data("target");
        a.removeClass("active"), $(this).addClass("active"), t.each(function() {
            $(this).css("display", $(this).attr("id") === e ? "block" : "none");
        });
    });
}

$(".range-input").each(function(e, a) {
    const t = $(".value-display").eq(e);
    t.text(a.value), $(a).on("input propertychange change", function() {
        t.text($(this).val());
    });
});

$(document).on("dblclick", ".range-input, .cg-wheel-lum", function() {
    const def = this.defaultValue !== undefined ? this.defaultValue : 0;
    $(this).val(def).trigger("input");
});

$(".hue-slider").each(function() {
    updateHuePreview(this);
});

$(".hue-slider").on("input", function() {
    updateHuePreview(this);
});

setupTabs("colorTabsCM");
setupTabs("colorTabsCG");

$("#useCustomCurves").change(function() {
    $(this).prop("checked") ? ($("#withoutCustomCurves").addClass("d-none"), $("#withCustomCurves").removeClass("d-none")) : ($("#withoutCustomCurves").removeClass("d-none"), $("#withCustomCurves").addClass("d-none"));
});

let controlPoints = [{ x: 0, y: 0 }, { x: 255, y: 255 }];
const width = 255,
    height = 255,
    svg = d3.select("svg").attr("width", width + 40).attr("height", height + 40),
    xScale = d3.scaleLinear().domain([0, 255]).range([20, width + 20]),
    yScale = d3.scaleLinear().domain([0, 255]).range([height + 20, 20]),
    grid = svg.append("g").attr("class", "grid"),
    line = d3.line().x(e => xScale(e.x)).y(e => yScale(e.y)).curve(d3.curveMonotoneX),
    path = svg.append("path").attr("class", "curve-line");

function updateCurve() {
    controlPoints.sort((e, a) => e.x - a.x), path.attr("d", line(controlPoints)), svg.selectAll(".control-point").remove(), svg.selectAll(".control-point").data(controlPoints).enter().append("circle").attr("class", "control-point").attr("r", 6).attr("cx", e => xScale(e.x)).attr("cy", e => yScale(e.y)).call(d3.drag().on("start", function(e, a) {
        d3.select(this).raise();
    }).on("drag", function(e, a) {
        var [e, t] = d3.pointer(e, svg.node());
        a.x = Math.round(Math.max(0, Math.min(255, xScale.invert(e)))), a.y = Math.round(Math.max(0, Math.min(255, yScale.invert(t)))), updateCurve();
    })).on("contextmenu", function(e, a) {
        e.preventDefault(), 2 < controlPoints.length && (controlPoints = controlPoints.filter(e => e !== a), updateCurve());
    }), $("#coordinates").val(JSON.stringify(controlPoints, null, 2)), window.fcPreview && (window.fcPreview.updateCurveLut(controlPoints), window.fcPreview.render());
}

function showToast(e) {
    var a = document.getElementById("toastContainer");
    const t = document.createElement("div");
    t.className = "toast align-items-center text-bg-warning border-0 mb-2", t.setAttribute("role", "alert"), t.setAttribute("aria-live", "assertive"), t.setAttribute("aria-atomic", "true"), t.innerHTML = `<div class="d-flex"><div class="toast-body">${e}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`, a.appendChild(t), new bootstrap.Toast(t).show(), t.addEventListener("hidden.bs.toast", () => {
        t.remove();
    });
}

grid.selectAll(".grid-line-x").data(d3.range(0, 256, 51)).enter().append("line").attr("x1", e => xScale(e)).attr("x2", e => xScale(e)).attr("y1", yScale(0)).attr("y2", yScale(255)).attr("class", "grid-line-x");
grid.selectAll(".grid-line-y").data(d3.range(0, 256, 51)).enter().append("line").attr("y1", e => yScale(e)).attr("y2", e => yScale(e)).attr("x1", xScale(0)).attr("x2", xScale(255)).attr("class", "grid-line-y");
svg.selectAll(".tick-label-x").data(d3.range(0, 256, 51)).enter().append("text").attr("class", "tick-label").attr("x", e => xScale(e)).attr("y", height + 25).attr("text-anchor", "middle").text(e => e);
svg.selectAll(".tick-label-y").data(d3.range(0, 256, 51)).enter().append("text").attr("class", "tick-label").attr("x", 5).attr("y", e => yScale(e) + 4).attr("text-anchor", "start").text(e => e);
svg.append("text").attr("class", "axis-label").attr("x", width / 2).attr("y", height + 35).attr("text-anchor", "middle").text("");
svg.append("text").attr("class", "axis-label").attr("x", -height / 2).attr("y", 10).attr("transform", "rotate(-90)").attr("text-anchor", "middle").text("");
svg.append("line").attr("x1", xScale(0)).attr("y1", yScale(0)).attr("x2", xScale(255)).attr("y2", yScale(255)).attr("stroke", "gray").attr("stroke-width", 1).attr("stroke-dasharray", "5,5").attr("class", "diagonal-grid");

svg.on("click", function(e) {
    if (!(20 <= controlPoints.length)) {
        var [e, a] = d3.pointer(e, svg.node());
        const t = Math.round(xScale.invert(e));
        e = Math.round(yScale.invert(a));
        controlPoints.some(e => e.x === t) || (controlPoints.push({ x: t, y: e }), updateCurve());
    }
});

var styleName, styleComment, sharpen, midSharpen, clarity, contrast, highlights, shadows, blackLevel, whiteLevel, saturation, cbHueRed, cbSatRed, cbLumRed, cbHueOrange, cbSatOrange, cbLumOrange, cbHueYellow, cbSatYellow, cbLumYellow, cbHueGreen, cbSatGreen, cbLumGreen, cbHueCyan, cbSatCyan, cbLumCyan, cbHueBlue, cbSatBlue, cbLumBlue, cbHuePurple, cbSatPurple, cbLumPurple, cbHueMagenta, cbSatMagenta, cbLumMagenta, cgHueHighlight, cgSatHighlight, cgLumHighlight, cgHueMidtone, cgSatMidtone, cgLumMidtone, cgHueShadow, cgSatShadow, cgLumShadow, cgBlending, cgBalance, pointCurves, customCurves = [];

function resetValues() {
    styleName = "FlexColorProfile", styleComment = "", sharpen = 2, midSharpen = 1, clarity = .5, saturation = whiteLevel = blackLevel = shadows = highlights = contrast = 0;
    ["Red", "Orange", "Yellow", "Green", "Cyan", "Blue", "Purple", "Magenta"].forEach(e => {
        window["cbHue" + e] = 0, window["cbLum" + e] = window["cbSat" + e] = 0;
    });
    ["Highlight", "Midtone", "Shadow"].forEach(e => {
        window["cgHue" + e] = 0, window["cgLum" + e] = window["cgSat" + e] = 0;
    }), cgBlending = 50, pointCurves = cgBalance = 0, customCurves = [];
}

function readName(e) {
    return String.fromCharCode(...e.slice(24, 43)).split("\0", 1)[0];
}

function readValue(e, a, t) {
    return (e[a] - 128) / t;
}

function readColorBlender(t) {
    let r = {};
    return ["Red", "Orange", "Yellow", "Green", "Cyan", "Blue", "Purple", "Magenta"].forEach((e, a) => {
        a = 332 + 3 * a;
        r["cbHue" + e] = t[a] - 128, r["cbSat" + e] = t[1 + a] - 128, r["cbLum" + e] = t[2 + a] - 128;
    }), r;
}

function readColorGrading(t) {
    let r = {};
    return ["Highlight", "Midtone", "Shadow"].forEach((e, a) => {
        a = 368 + 4 * a;
        r["cgHue" + e] = ((15 & t[a]) << 8) + t[1 + a], r["cgSat" + e] = t[2 + a] - 128, r["cgLum" + e] = t[3 + a] - 128;
    }), r.cgBlending = t[384] - 128, r.cgBalance = t[386] - 128, r;
}

function readCommentChunk(buf) {
    const BASE_LEN = 392;
    if (buf[389] !== 1 || buf[390] !== 1 || buf.byteLength < BASE_LEN + 8) return null;
    const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const payloadLength = view.getUint32(BASE_LEN, false);
    if (payloadLength === 0 || payloadLength % 2 !== 0) return null;
    const nextChunkTypeOffset = BASE_LEN + 4 + payloadLength;
    if (nextChunkTypeOffset + 4 > buf.byteLength) return null;
    return {
        payloadLength,
        nextChunkType: view.getUint32(nextChunkTypeOffset, false)
    };
}

function readComment(buf) {
    const chunk = readCommentChunk(buf);
    if (!chunk) return "";
    const payload = buf.slice(396, 396 + chunk.payloadLength);
    const terminator = payload.indexOf(0);
    const text = payload.slice(0, terminator === -1 ? payload.length : terminator);
    return new TextDecoder().decode(text);
}

function getToneCurveStart(buf) {
    const BASE_LEN = 392;
    const chunk = readCommentChunk(buf);
    if (chunk) {
        if (chunk.nextChunkType !== 2) return null;
        const start = BASE_LEN + 4 + chunk.payloadLength + 4;
        return buf.byteLength >= start + 528 ? start : null;
    }
    return buf.byteLength >= BASE_LEN + 528 ? BASE_LEN : null;
}

function readNP3(e) {
    resetValues();
    var a = new FileReader;
    a.onload = function(e) {
        var a = new Uint8Array(e.target.result),
            e = (styleName = readName(a), styleComment = readComment(a), sharpen = readValue(a, 82, 4), midSharpen = readValue(a, 242, 4), clarity = readValue(a, 92, 4), contrast = readValue(a, 272, 1), highlights = readValue(a, 282, 1), shadows = readValue(a, 292, 1), whiteLevel = readValue(a, 302, 1), blackLevel = readValue(a, 312, 1), saturation = readValue(a, 322, 1), readColorBlender(a)),
            e = (Object.assign(window, e), readColorGrading(a));
        Object.assign(window, e);
        var tcStart = getToneCurveStart(a);
        if (-127 === contrast && tcStart !== null) {
            var offsetDelta = tcStart - 392;
            pointCurves = a[404 + offsetDelta], customCurves = [];
            for (let e = 0; e < pointCurves; e++) {
                var t = a[405 + offsetDelta + 2 * e],
                    r = a[405 + offsetDelta + 2 * e + 1];
                customCurves.push([t, r]);
            }
        }
        setAllValues();
    }, a.readAsArrayBuffer(e);
}

function readXMP(e) {
    resetValues();
    var a = new FileReader;
    a.onload = function(ev) {
        let xmpContent = ev.target.result;

        function getVal(prop) {
            let m = xmpContent.match(new RegExp('(?:crs:)?' + prop + '\\s*=\\s*["\']([+-]?\\d+(?:\\.\\d+)?)["\']|<(?:crs:)?' + prop + '>([+-]?\\d+(?:\\.\\d+)?)</', 'i'));
            if (m) {
                let v = parseFloat(m[1] !== undefined ? m[1] : m[2]);
                return isNaN(v) ? undefined : v;
            }
            return undefined;
        }

        let n;
        var nameMatch = xmpContent.match(/<crs:Name>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/i) || xmpContent.match(/crs:Name\s*=\s*["']([^"']+)["']/i);
        styleName = nameMatch ? nameMatch[1].trim().slice(0, 19) : "Untitled";

        void 0 !== (n = getVal('Sharpness')) && (sharpen = .25 * Math.round((+n / 150 * 12 - 3) / .25));
        void 0 !== (n = getVal('Clarity2012')) && (clarity = .25 * Math.round(((n + 100) / 200 * 10 - 5) / .25));

        if (xmpContent.includes('crs:ToneCurveName2012="Custom"') || xmpContent.includes('<crs:ToneCurveName2012>Custom</')) {
            contrast = highlights = shadows = blackLevel = whiteLevel = -127;
            var curveMatch = xmpContent.match(/<crs:ToneCurvePV2012>[\s\S]*?<rdf:Seq>([\s\S]*?)<\/rdf:Seq>/i);
            if (curveMatch) {
                var seqItems = curveMatch[1].match(/<rdf:li>(\d+),\s*(\d+)<\/rdf:li>/g);
                if (seqItems) {
                    pointCurves = seqItems.length;
                    customCurves = seqItems.map(item => {
                        var [x, y] = item.match(/\d+/g).map(Number);
                        return [x, y];
                    });
                }
            }
        } else {
            void 0 !== (n = getVal('Contrast2012')) && (contrast = n);
            void 0 !== (n = getVal('Highlights2012')) && (highlights = n);
            void 0 !== (n = getVal('Shadows2012')) && (shadows = n);
            void 0 !== (n = getVal('Whites2012')) && (whiteLevel = n);
            void 0 !== (n = getVal('Blacks2012')) && (blackLevel = n);
        }

        void 0 !== (n = getVal('Saturation')) && (saturation = n);

        const colorMap = {
            Red: ["Red"],
            Orange: ["Orange"],
            Yellow: ["Yellow"],
            Green: ["Green"],
            Cyan: ["Aqua", "Cyan"],
            Blue: ["Blue"],
            Purple: ["Purple"],
            Magenta: ["Magenta"]
        };

        Object.keys(colorMap).forEach(col => {
            let aliases = colorMap[col];
            let hVal, sVal, lVal;
            for (let alias of aliases) {
                if (hVal === undefined) hVal = getVal('HueAdjustment' + alias);
                if (sVal === undefined) sVal = getVal('SaturationAdjustment' + alias);
                if (lVal === undefined) lVal = getVal('LuminanceAdjustment' + alias);
            }
            if (hVal !== undefined) window["cbHue" + col] = hVal;
            if (sVal !== undefined) window["cbSat" + col] = sVal;
            if (lVal !== undefined) window["cbLum" + col] = lVal;
        });

        void 0 !== (n = getVal('SplitToningHighlightHue')) && (cgHueHighlight = 360 === n ? 0 : n);
        void 0 !== (n = getVal('SplitToningHighlightSaturation')) && (cgSatHighlight = n);
        void 0 !== (n = getVal('ColorGradeHighlightLum')) && (cgLumHighlight = n);
        void 0 !== (n = getVal('ColorGradeMidtoneHue')) && (cgHueMidtone = 360 === n ? 0 : n);
        void 0 !== (n = getVal('ColorGradeMidtoneSat')) && (cgSatMidtone = n);
        void 0 !== (n = getVal('ColorGradeMidtoneLum')) && (cgLumMidtone = n);
        void 0 !== (n = getVal('SplitToningShadowHue')) && (cgHueShadow = 360 === n ? 0 : n);
        void 0 !== (n = getVal('SplitToningShadowSaturation')) && (cgSatShadow = n);
        void 0 !== (n = getVal('ColorGradeShadowLum')) && (cgLumShadow = n);
        void 0 !== (n = getVal('SplitToningBalance')) && (cgBalance = n);
        void 0 !== (n = getVal('ColorGradeBlending')) && (cgBlending = n);

        setAllValues();
    };
    a.readAsText(e);
}

function setAllValues() {
    function e() {
        $("#useCustomCurves").prop("checked") ? ($("#withoutCustomCurves").addClass("d-none"), $("#withCustomCurves").removeClass("d-none")) : ($("#withoutCustomCurves").removeClass("d-none"), $("#withCustomCurves").addClass("d-none"));
    }
    $("#bsStyleName").val(styleName);
    $("#bsComment").val(styleComment);
    $("#bsSharpen").val(sharpen);
    $("#bsMidSharpen").val(midSharpen);
    $("#bsClarity").val(clarity);
    $("#bsSaturation").val(saturation);

    controlPoints = -127 !== contrast ? ($("#bsContrast").val(contrast), $("#bsHighlight").val(highlights), $("#bsShadow").val(shadows), $("#bsWhite").val(whiteLevel), $("#bsBlack").val(blackLevel), $("#useCustomCurves").prop("checked", !1), e(), [{ x: 0, y: 0 }, { x: 255, y: 255 }]) : ($("#bsContrast").val(0), $("#bsHighlight").val(0), $("#bsShadow").val(0), $("#bsWhite").val(0), $("#bsBlack").val(0), $("#useCustomCurves").prop("checked", !0), e(), customCurves.map(e => ({ x: e[0], y: e[1] })));

    updateCurve();
    $("#cmHueRed").val(cbHueRed);
    $("#cmSatRed").val(cbSatRed);
    $("#cmLumRed").val(cbLumRed);
    $("#cmHueOrange").val(cbHueOrange);
    $("#cmSatOrange").val(cbSatOrange);
    $("#cmLumOrange").val(cbLumOrange);
    $("#cmHueYellow").val(cbHueYellow);
    $("#cmSatYellow").val(cbSatYellow);
    $("#cmLumYellow").val(cbLumYellow);
    $("#cmHueGreen").val(cbHueGreen);
    $("#cmSatGreen").val(cbSatGreen);
    $("#cmLumGreen").val(cbLumGreen);
    $("#cmHueCyan").val(cbHueCyan);
    $("#cmSatCyan").val(cbSatCyan);
    $("#cmLumCyan").val(cbLumCyan);
    $("#cmHueBlue").val(cbHueBlue);
    $("#cmSatBlue").val(cbSatBlue);
    $("#cmLumBlue").val(cbLumBlue);
    $("#cmHuePurple").val(cbHuePurple);
    $("#cmSatPurple").val(cbSatPurple);
    $("#cmLumPurple").val(cbLumPurple);
    $("#cmHueMagenta").val(cbHueMagenta);
    $("#cmSatMagenta").val(cbSatMagenta);
    $("#cmLumMagenta").val(cbLumMagenta);

    $("#cgHueHighlight").val(cgHueHighlight);
    $("#cgSatHighlight").val(cgSatHighlight);
    $("#cgLumHighlight").val(cgLumHighlight);
    $("#cgHueMidtone").val(cgHueMidtone);
    $("#cgSatMidtone").val(cgSatMidtone);
    $("#cgLumMidtone").val(cgLumMidtone);
    $("#cgHueShadow").val(cgHueShadow);
    $("#cgSatShadow").val(cgSatShadow);
    $("#cgLumShadow").val(cgLumShadow);
    $("#cgBlending").val(cgBlending);
    $("#cgBalance").val(cgBalance);

    $(".range-input").each(function(e, a) {
        $(".value-display").eq(e).text(a.value);
    });
    updateHuePreview("#cgHueHighlight");
    updateHuePreview("#cgHueMidtone");
    updateHuePreview("#cgHueShadow");
    if (typeof syncColorWheelsFromSliders === "function") syncColorWheelsFromSliders();
    window.fcPreview && (window.fcPreview.updateCurveLut(controlPoints), window.fcPreview.render());
}

function getAllValues() {
    function e(e) {
        return $(e).val();
    }
    resetValues();
    styleName = e("#bsStyleName");
    styleComment = e("#bsComment") || "";
    sharpen = parseFloat(e("#bsSharpen"));
    midSharpen = parseFloat(e("#bsMidSharpen"));
    clarity = parseFloat(e("#bsClarity"));
    saturation = parseFloat(e("#bsSaturation"));
    pointCurves = $("#useCustomCurves").prop("checked") ? (contrast = highlights = shadows = blackLevel = whiteLevel = -127, (customCurves = controlPoints.map(e => [e.x, e.y])).length) : (contrast = parseFloat(e("#bsContrast")), highlights = parseFloat(e("#bsHighlight")), shadows = parseFloat(e("#bsShadow")), whiteLevel = parseFloat(e("#bsWhite")), blackLevel = parseFloat(e("#bsBlack")), customCurves = [], 0);

    cbHueRed = parseFloat(e("#cmHueRed"));
    cbSatRed = parseFloat(e("#cmSatRed"));
    cbLumRed = parseFloat(e("#cmLumRed"));
    cbHueOrange = parseFloat(e("#cmHueOrange"));
    cbSatOrange = parseFloat(e("#cmSatOrange"));
    cbLumOrange = parseFloat(e("#cmLumOrange"));
    cbHueYellow = parseFloat(e("#cmHueYellow"));
    cbSatYellow = parseFloat(e("#cmSatYellow"));
    cbLumYellow = parseFloat(e("#cmLumYellow"));
    cbHueGreen = parseFloat(e("#cmHueGreen"));
    cbSatGreen = parseFloat(e("#cmSatGreen"));
    cbLumGreen = parseFloat(e("#cmLumGreen"));
    cbHueCyan = parseFloat(e("#cmHueCyan"));
    cbSatCyan = parseFloat(e("#cmSatCyan"));
    cbLumCyan = parseFloat(e("#cmLumCyan"));
    cbHueBlue = parseFloat(e("#cmHueBlue"));
    cbSatBlue = parseFloat(e("#cmSatBlue"));
    cbLumBlue = parseFloat(e("#cmLumBlue"));
    cbHuePurple = parseFloat(e("#cmHuePurple"));
    cbSatPurple = parseFloat(e("#cmSatPurple"));
    cbLumPurple = parseFloat(e("#cmLumPurple"));
    cbHueMagenta = parseFloat(e("#cmHueMagenta"));
    cbSatMagenta = parseFloat(e("#cmSatMagenta"));
    cbLumMagenta = parseFloat(e("#cmLumMagenta"));

    cgHueHighlight = parseFloat(e("#cgHueHighlight"));
    cgSatHighlight = parseFloat(e("#cgSatHighlight"));
    cgLumHighlight = parseFloat(e("#cgLumHighlight"));
    cgHueMidtone = parseFloat(e("#cgHueMidtone"));
    cgSatMidtone = parseFloat(e("#cgSatMidtone"));
    cgLumMidtone = parseFloat(e("#cgLumMidtone"));
    cgHueShadow = parseFloat(e("#cgHueShadow"));
    cgSatShadow = parseFloat(e("#cgSatShadow"));
    cgLumShadow = parseFloat(e("#cgLumShadow"));
    cgBlending = parseFloat(e("#cgBlending"));
    cgBalance = parseFloat(e("#cgBalance"));

    createNP3File();
}

function downloadNP3(e, a) {
    e = new Blob([e], { type: "application/octet-stream" });
    e = URL.createObjectURL(e);
    a = $("<a>").attr("href", e).attr("download", a + ".np3").appendTo("body");
    a[0].click();
    a.remove();
    URL.revokeObjectURL(e);
    showToast("Picture Style '" + styleName + "' file created successfully!");
    resetValues();
}

function createNP3File() {
    var e = new Uint8Array([78, 67, 80, 0, 0, 0, 1, 0, 0, 0, 0, 4, 48, 51, 49, 48, 0, 0, 2, 0, 0, 0, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 2, 0, 32, 0, 0, 4, 0, 0, 0, 0, 2, 0, 0, 0, 0, 5, 0, 0, 0, 0, 2, 255, 1, 0, 0, 6, 0, 0, 0, 0, 2, 136, 4, 0, 0, 7, 0, 0, 0, 0, 2, 130, 4, 0, 0, 8, 0, 0, 0, 0, 2, 255, 4, 0, 0, 9, 0, 0, 0, 0, 2, 255, 4, 0, 0, 10, 0, 0, 0, 0, 2, 255, 4, 0, 0, 11, 0, 0, 0, 0, 2, 255, 4, 0, 0, 12, 0, 0, 0, 0, 2, 255, 0, 0, 0, 13, 0, 0, 0, 0, 2, 255, 0, 0, 0, 14, 0, 0, 0, 0, 2, 255, 4, 0, 0, 15, 0, 0, 0, 0, 2, 255, 1, 0, 0, 16, 0, 0, 0, 0, 2, 255, 1, 0, 0, 17, 0, 0, 0, 0, 2, 255, 1, 0, 0, 18, 0, 0, 0, 0, 2, 255, 1, 0, 0, 19, 0, 0, 0, 0, 2, 255, 1, 0, 0, 20, 0, 0, 0, 0, 2, 128, 1, 0, 0, 21, 0, 0, 0, 0, 2, 255, 10, 0, 0, 22, 0, 0, 0, 0, 2, 132, 4, 0, 0, 23, 0, 0, 0, 0, 2, 255, 4, 0, 0, 24, 0, 0, 0, 0, 2, 255, 4, 0, 0, 25, 0, 0, 0, 0, 2, 128, 1, 0, 0, 26, 0, 0, 0, 0, 2, 128, 1, 0, 0, 27, 0, 0, 0, 0, 2, 128, 1, 0, 0, 28, 0, 0, 0, 0, 2, 128, 1, 0, 0, 29, 0, 0, 0, 0, 2, 128, 1, 0, 0, 30, 0, 0, 0, 0, 2, 128, 1, 0, 0, 31, 0, 0, 0, 0, 28, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 1, 1, 1, 0, 0, 0, 32, 0, 0, 0, 0, 20, 128, 0, 128, 128, 128, 0, 128, 128, 128, 0, 128, 128, 1, 1, 1, 0, 178, 1, 128, 1, 0, 0, 0, 0]);
    if (void 0 === styleName) return null;
    var a = {
            red: { hue: cbHueRed, chroma: cbSatRed, brightness: cbLumRed },
            orange: { hue: cbHueOrange, chroma: cbSatOrange, brightness: cbLumOrange },
            yellow: { hue: cbHueYellow, chroma: cbSatYellow, brightness: cbLumYellow },
            green: { hue: cbHueGreen, chroma: cbSatGreen, brightness: cbLumGreen },
            cyan: { hue: cbHueCyan, chroma: cbSatCyan, brightness: cbLumCyan },
            blue: { hue: cbHueBlue, chroma: cbSatBlue, brightness: cbLumBlue },
            purple: { hue: cbHuePurple, chroma: cbSatPurple, brightness: cbLumPurple },
            magenta: { hue: cbHueMagenta, chroma: cbSatMagenta, brightness: cbLumMagenta }
        },
        t = {
            shadows: { hue: cgHueShadow, chroma: cgSatShadow, brightness: cgLumShadow },
            midTone: { hue: cgHueMidtone, chroma: cgSatMidtone, brightness: cgLumMidtone },
            highlights: { hue: cgHueHighlight, chroma: cgSatHighlight, brightness: cgLumHighlight },
            blending: cgBlending,
            balance: cgBalance
        };

    function r(e, a, t) {
        return Math.min(t, Math.max(a, e));
    }

    function l(e) {
        return (e % 360 + 360) % 360;
    }

    var n, c, o, s, i = new Uint8Array(e);
    const safeName = (styleName || "").slice(0, 19);
    for (let idx = 0; idx < safeName.length; idx++) i[24 + idx] = safeName.charCodeAt(idx);
    i[82] = 128 + 4 * r(sharpen, -3, 9), i[242] = 128 + 4 * r(midSharpen, -5, 5), i[92] = 128 + 4 * r(clarity, -5, 5), i[272] = 128 + r(contrast, -100, 100), i[282] = 128 + r(highlights, -100, 100), i[292] = 128 + r(shadows, -100, 100), i[302] = 128 + r(whiteLevel, -100, 100), i[312] = 128 + r(blackLevel, -100, 100), i[322] = 128 + r(saturation, -100, 100);

    var u = i,
        d = a;
    for ([n, c] of Object.entries({ red: 332, orange: 335, yellow: 338, green: 341, cyan: 344, blue: 347, purple: 350, magenta: 353 })) {
        b = v = m = h = g = void 0;
        var [g, h, m = {}] = [u, c, d[n]], { hue: m = 0, chroma: v = 0, brightness: b = 0 } = m;
        g[h] = 128 + r(m, -100, 100), g[h + 1] = 128 + r(v, -100, 100), g[h + 2] = 128 + r(b, -100, 100);
    }

    var p = i,
        S = t;
    for ([o, s] of Object.entries({ highlights: 368, midTone: 372, shadows: 376 })) {
        L = C = y = H = w = void 0;
        var [w, H, y = {}] = [p, s, S[o]], { hue: y = 0, chroma: C = 0, brightness: L = 0 } = y, y = l(y);
        w[H] = 128 + (y >> 8), w[H + 1] = 255 & y, w[H + 2] = 128 + r(C, -100, 100), w[H + 3] = 128 + r(L, -100, 100);
    }

    p[384] = 128 + r(S.blending ?? 50, -100, 100);
    p[386] = 128 + r(S.balance ?? 0, -100, 100);

    const hasToneCurve = -127 === contrast;
    const commentText = (styleComment || "").slice(0, 255);
    const hasComment = commentText.length > 0;
    if (hasComment) {
        const rawUtf8 = new TextEncoder().encode(commentText).slice(0, 255);
        const paddedLen = (rawUtf8.length + 1) % 2 === 0 ? rawUtf8.length + 1 : rawUtf8.length + 2;
        const payload = new Uint8Array(paddedLen);
        payload.set(rawUtf8, 0);
        const withComment = new Uint8Array(i.length + 4 + payload.length + 4);
        withComment.set(i, 0);
        withComment[389] = 1;
        withComment[390] = 1;
        const view = new DataView(withComment.buffer);
        view.setUint32(i.length, payload.length, false);
        withComment.set(payload, i.length + 4);
        view.setUint32(i.length + 4 + payload.length, hasToneCurve ? 2 : 0, false);
        i = withComment;
    }

    if (!hasToneCurve) {
        return downloadNP3(i, safeName), i;
    }

    i[272] = 1; i[282] = 1; i[292] = 1; i[302] = 1; i[312] = 1; i[222] = 255;
    if (!hasComment) i[391] = 2;
    const offsetDelta = i.length - 392;
    e = Uint8Array.from([0, 0, 2, 66, 73, 48, 0, 255, 0, 255, 1, 0, 2, 0, 0, 255, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 1, 0, 1, 128, 2, 0, 2, 128, 3, 0, 3, 128, 4, 0, 4, 128, 5, 0, 5, 128, 6, 0, 6, 128, 7, 0, 7, 128, 8, 0, 8, 128, 9, 0, 9, 128, 10, 0, 10, 128, 11, 0, 11, 128, 12, 0, 12, 128, 13, 0, 13, 128, 14, 0, 14, 128, 15, 0, 15, 128, 16, 0, 16, 128, 17, 0, 17, 128, 18, 0, 18, 128, 19, 0, 19, 128, 20, 0, 20, 128, 21, 0, 21, 128, 22, 0, 22, 128, 23, 0, 23, 128, 24, 0, 24, 128, 25, 0, 25, 128, 26, 0, 26, 128, 27, 0, 27, 128, 28, 0, 28, 128, 29, 0, 29, 128, 30, 0, 30, 128, 31, 0, 31, 128, 32, 0, 32, 128, 33, 0, 33, 128, 34, 0, 34, 128, 35, 0, 35, 128, 36, 0, 36, 128, 37, 0, 37, 128, 38, 0, 38, 128, 39, 0, 39, 128, 40, 0, 40, 128, 41, 0, 41, 128, 42, 0, 42, 128, 43, 0, 43, 128, 44, 0, 44, 128, 45, 0, 45, 128, 46, 0, 46, 128, 47, 0, 47, 128, 48, 0, 48, 128, 49, 0, 49, 128, 50, 0, 50, 128, 51, 0, 51, 128, 52, 0, 52, 128, 53, 0, 53, 128, 54, 0, 54, 128, 55, 0, 55, 128, 56, 0, 56, 128, 57, 0, 57, 128, 58, 0, 58, 128, 59, 0, 59, 128, 60, 0, 60, 128, 61, 0, 61, 128, 62, 0, 62, 128, 63, 0, 63, 128, 64, 0, 64, 127, 64, 255, 65, 127, 65, 255, 66, 127, 66, 255, 67, 127, 67, 255, 68, 127, 68, 255, 69, 127, 69, 255, 70, 127, 70, 255, 71, 127, 71, 255, 72, 127, 72, 255, 73, 127, 73, 255, 74, 127, 74, 255, 75, 127, 75, 255, 76, 127, 76, 255, 77, 127, 77, 255, 78, 127, 78, 255, 79, 127, 79, 255, 80, 127, 80, 255, 81, 127, 81, 255, 82, 127, 82, 255, 83, 127, 83, 255, 84, 127, 84, 255, 85, 127, 85, 255, 86, 127, 86, 255, 87, 127, 87, 255, 88, 127, 88, 255, 89, 127, 89, 255, 90, 127, 90, 255, 91, 127, 91, 255, 92, 127, 92, 255, 93, 127, 93, 255, 94, 127, 94, 255, 95, 127, 95, 255, 96, 127, 96, 255, 97, 127, 97, 255, 98, 127, 98, 255, 99, 127, 99, 255, 100, 127, 100, 255, 101, 127, 101, 255, 102, 127, 102, 255, 103, 127, 103, 255, 104, 127, 104, 255, 105, 127, 105, 255, 106, 127, 106, 255, 107, 127, 107, 255, 108, 127, 108, 255, 109, 127, 109, 255, 110, 127, 110, 255, 111, 127, 111, 255, 112, 127, 112, 255, 113, 127, 113, 255, 114, 127, 114, 255, 115, 127, 115, 255, 116, 127, 116, 255, 117, 127, 117, 255, 118, 127, 118, 255, 119, 127, 119, 255, 120, 127, 120, 255, 121, 127, 121, 255, 122, 127, 122, 255, 123, 127, 123, 255, 124, 127, 124, 255, 125, 127, 125, 255, 126, 127, 126, 255, 127, 127, 127, 255, 0, 0, 0, 0]);
    (a = new Uint8Array(i.length + e.length)).set(i, 0);
    a.set(e, i.length);
    a[404 + offsetDelta] = pointCurves;
    t = customCurves.flat();
    e = new Uint8Array(t);
    a.set(e, 405 + offsetDelta);
    return downloadNP3(a, safeName), a;
}

$(document).ready(function() {
    $("body").css({ "-webkit-user-select": "none", "-moz-user-select": "none", "-ms-user-select": "none", "user-select": "none" });
    updateCurve();
    $("#fileInput").on("change", function(e) {
        var a, file = e.target.files[0];
        file && ((a = file.name.toLowerCase()).endsWith(".np3") ? (readNP3(file), showToast("NP3 file settings applied successfully!")) : a.endsWith(".xmp") ? (readXMP(file), showToast("XMP Preset file settings applied successfully!")) : showToast("Oops! That file format isn’t supported. Try uploading a different one."));
    });
    $("#saveButton").click(function() {
        getAllValues();
    });
    $("#confirmResetBtn").click(function() {
        resetValues();
        setAllValues();
        const modalEl = document.getElementById("modalConfirmReset");
        const modalInstance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modalInstance.hide();
        showToast("All parameters have been reset to default.");
    });
    initColorWheels();
});

const cgWheelBaseImages = {};

function drawColorWheelBase(canvas) {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = w / 2 - 2;
    const ctx = canvas.getContext("2d");
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const idx = (y * w + x) * 4;
            if (dist <= radius) {
                const sat = Math.min(1, dist / radius);
                let hue = (Math.atan2(dy, dx) * 180) / Math.PI;
                if (hue < 0) hue += 360;
                const [r, g, b] = hslToRgb255(hue, sat * 100, 50);
                // Blend towards neutral gray (#808080) at center
                data[idx] = Math.round(128 + (r - 128) * sat);
                data[idx + 1] = Math.round(128 + (g - 128) * sat);
                data[idx + 2] = Math.round(128 + (b - 128) * sat);
                data[idx + 3] = 255;
            } else {
                data[idx + 3] = 0;
            }
        }
    }
    return imgData;
}

function hslToRgb255(h, s, l) {
    s /= 100;
    l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}

function renderColorWheel(zone) {
    const canvas = document.getElementById("cgWheel" + zone);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!cgWheelBaseImages[zone]) {
        cgWheelBaseImages[zone] = drawColorWheelBase(canvas);
    }
    ctx.putImageData(cgWheelBaseImages[zone], 0, 0);

    const hue = parseFloat($("#cgHue" + zone).val()) || 0;
    const sat = Math.max(0, Math.min(100, parseFloat($("#cgSat" + zone).val()) || 0));
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = canvas.width / 2 - 2;
    const rad = (hue * Math.PI) / 180;
    const dist = (sat / 100) * radius;
    const px = cx + Math.cos(rad) * dist;
    const py = cy + Math.sin(rad) * dist;

    // Crosshair at center
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx + 5, cy);
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx, cy + 5);
    ctx.stroke();

    // Reticle
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hue}, ${sat}%, 50%)`;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#000000";
    ctx.stroke();
}

function syncColorWheelsFromSliders() {
    ["Shadow", "Midtone", "Highlight"].forEach(zone => {
        renderColorWheel(zone);
        const lum = $("#cgLum" + zone).val();
        $("#cgWheelLum" + zone).val(lum);
        $("#cgWheelLum" + zone + "Val").text(lum);
    });
}

function initColorWheels() {
    $("#cgModeSlidersBtn").on("click", function() {
        $(this).addClass("active btn-dark").removeClass("btn-outline-dark");
        $("#cgModeWheelsBtn").removeClass("active btn-dark").addClass("btn-outline-dark");
        $("#cgSlidersView").removeClass("d-none");
        $("#cgWheelsView").addClass("d-none");
    });

    $("#cgModeWheelsBtn").on("click", function() {
        $(this).addClass("active btn-dark").removeClass("btn-outline-dark");
        $("#cgModeSlidersBtn").removeClass("active btn-dark").addClass("btn-outline-dark");
        $("#cgWheelsView").removeClass("d-none");
        $("#cgSlidersView").addClass("d-none");
        syncColorWheelsFromSliders();
    });

    ["Shadow", "Midtone", "Highlight"].forEach(zone => {
        const canvas = document.getElementById("cgWheel" + zone);
        if (!canvas) return;
        let dragging = false;

        function updateFromPointer(ev) {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const x = (ev.clientX - rect.left) * scaleX;
            const y = (ev.clientY - rect.top) * scaleY;
            const cx = canvas.width / 2;
            const cy = canvas.height / 2;
            const radius = canvas.width / 2 - 2;
            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));
            let hue = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
            if (hue < 0) hue += 360;
            const sat = Math.round((dist / radius) * 100);

            $("#cgHue" + zone).val(hue).trigger("input");
            $("#cgSat" + zone).val(sat).trigger("input");
            renderColorWheel(zone);
        }

        canvas.addEventListener("pointerdown", ev => {
            dragging = true;
            canvas.setPointerCapture(ev.pointerId);
            updateFromPointer(ev);
        });
        canvas.addEventListener("pointermove", ev => {
            if (dragging) updateFromPointer(ev);
        });
        canvas.addEventListener("pointerup", () => { dragging = false; });
        canvas.addEventListener("pointercancel", () => { dragging = false; });
        canvas.addEventListener("dblclick", () => {
            $("#cgHue" + zone).val(0).trigger("input");
            $("#cgSat" + zone).val(0).trigger("input");
            renderColorWheel(zone);
        });

        $("#cgHue" + zone + ", #cgSat" + zone + ", #cgLum" + zone).on("input change", () => {
            syncColorWheelsFromSliders();
        });
    });

    $(".cg-wheel-lum").on("input change", function() {
        const zone = $(this).data("target");
        const val = $(this).val();
        $("#cgWheelLum" + zone + "Val").text(val);
        $("#cgLum" + zone).val(val).trigger("input");
    });

    syncColorWheelsFromSliders();
}
