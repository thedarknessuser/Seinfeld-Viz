// Out of namespace

var margin = {top: 10, right: 30, bottom: 20, left: 25},
width = 800 - margin.left - margin.right,
height = 400 - margin.top - margin.bottom;
var x;
var y;

// Get namespace in scope of file
;(function() {

// Create title
d3.select("#bar_chart").append("svg")
	.attr("width", width + margin.left + margin.right)
	.attr("height", 50)
	.append("text")
		.attr("x", width/2 + 20)
		.attr("y", 30)
		.attr("stroke", "black")
		.attr("font-size", 30)
		.attr("text-anchor", "middle")
		.text("Percentage of Positive Lines (Top) vs Negative Lines (Bottom)");

var svg = d3.select("#bar_chart")
    .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .classed("graph", true)
    .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

// Make y axis

y = d3.scaleLinear()
    .domain([-0.5, 0.5])
    .range([height, 0]);
svg.append("g")
    .call(d3.axisLeft(y).ticks(4, ".0%").tickSizeOuter(0).tickSizeInner(0)).select(".domain").remove(); // Remove the left domain line

// Make reference lines

var linespots = [0.4, 0.2, 0, -0.2, -0.4];
svg.append("g")
    .selectAll("path")
    .data(linespots)
    .enter()
    .append("path")
        .attr("stroke", "#aaaaaa")
        .attr("fill", "none")
        .attr("stroke-dasharray", "0 6 0")
        .attr("d", function(d) {
            return "M0 " + y(d).toString() + " " + width.toString() + " " + y(d).toString(); 
        });

// Make placeholder x axis
x = d3.scaleBand()
    .domain([])
    .range([0, width])
    .padding([0.2]);
svg.append("g")
    .attr("transform", "translate(0," + height + ")")
    .classed("x_axis", true)
    .call(d3.axisBottom(x).tickSizeOuter(0));

})();

function makeBarChart(data) { // Expected format is an array of objects with Character, Postive Line %, and Negative Line %

    var svg = d3.select("#bar_chart").select(".graph").select("g");
    svg.selectAll(".bar_group").remove(); // Remove the old graph
    svg.selectAll(".x_axis").remove();

    // Make axis
    x = d3.scaleBand()
        .domain(d3.map(data, function(d){return(d["Character"])}).keys())
        .range([0, width])
        .padding([0.2]);
    svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .classed("x_axis", true)
        .call(d3.axisBottom(x).tickSizeOuter(0))
    .select(".tick").select("text") // Bold the text of the first element (average)
        .attr("font-weight", "Bold")

    // Add bars
    svg.append("g")
    .classed("bar_group", true)
    .selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
        .attr("x", function(d) { return x(d["Character"]) })
        .attr("y", function(d) { return y(d["Positive Lines %"]) })
        .attr("rx", 10)
        .attr("height", function(d) { return y(0) - y(d["Positive Lines %"])})
        .attr("width", x.bandwidth())
        .attr("fill", "#6ddd76");

    svg.append("g")
    .classed("bar_group", true)
    .selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
        .attr("x", function(d) { return x(d["Character"]) })
        .attr("y", function(d) { return y(0) })
        .attr("rx", 10)
        .attr("height", function(d) { return y(0) - y(d["Negative Lines %"]) })
        .attr("width", x.bandwidth())
        .attr("fill", "#ff5d5d");
    
    // Add average divding line
    svg.select(".bar_group").append("path")
        .attr("stroke", "#aaaaaa")
        .attr("fill", "none")
        .attr("stroke-dasharray", "0 6 0")
        .attr("d", function(d) {
            var xValue = (x(data[0]["Character"]) + x.bandwidth() + x.bandwidth() * 0.125).toString();
            return "M" + xValue + " 0 " + xValue + " " + height.toString();
        });


}