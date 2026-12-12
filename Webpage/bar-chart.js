// Out of namespace

var margin = {top: 10, right: 30, bottom: 20, left: 50},
width = 1000 - margin.left - margin.right,
height = 400 - margin.top - margin.bottom;
var x;
var y;

// Get namespace in scope of file
;(function() {

var svg = d3.select("#bar_chart")
    .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
    .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

d3.csv("../Export_Data/character_info.csv", function(csv) {
    // Convert csv to objects and numeric data
	for (var i = 0; i < csv.length; i++) {
		csv[i]["Total Words"] = Number(csv[i]["Total Words"]);
		csv[i]["Total Lines"] = Number(csv[i]["Total Lines"]);
		csv[i]["Average Line Length"] = Number(csv[i]["Average Line Length"]);
		csv[i]["Positive Lines %"] = Number(csv[i]["Positive Lines %"]) / 100;
		csv[i]["Negative Lines %"] = Number(csv[i]["Negative Lines %"]) / 100;
		csv[i]["Readability"] = Number(csv[i]["Readability"]);
		csv[i]["Character Words"] = csv[i]["Character Words"].replace("[", "").replace("]", "").split(', ');
		csv[i]["Character Words"].forEach(function(item, index, arr) {arr[index] = item.slice(1, -1)});
        csv[i]["Character"] = csv[i]["Character"].slice(0, 1) + csv[i]["Character"].slice(1).toLowerCase();
	}

    var groups = d3.map(csv, function(d) { return(d["Character"])}).keys();
    groups = ["Jerry", "George", "Kramer", "Elaine", "Carol", "Babu", "Nina", "Jackie", "Soup nazi"];
    var subgroups = ["Positive Lines %", "Negative Lines %"];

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
});

})();

function makeBarChart(data) { // Expected format is an array of objects with Character, Postive Line %, and Negative Line %

    var svg = d3.select("#bar_chart").select("svg").select("g");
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
        .call(d3.axisBottom(x).tickSizeOuter(0));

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
}