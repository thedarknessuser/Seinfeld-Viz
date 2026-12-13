// Get namespace in scope of file
;(function() {


// set the dimensions and margins of the graph
var margin = {top: 0, right: 0, bottom: 0, left: 0}
var width = 1050 - margin.left - margin.right
var height = 820 - margin.top - margin.bottom;
var currently_dragged = false;
var itr = 0.0;

// Create title
d3.select("#force_graph").append("svg")
	.attr("width", width + margin.left + margin.right)
	.attr("height", 75)
	.append("text")
		.attr("x", width/2)
		.attr("y", 50)
		.attr("stroke", "black")
		.attr("font-size", 50)
		.attr("text-anchor", "middle")
		.text("Social Connections in Seinfeld");

// append the svg object to the body of the page
var svg = d3.select("#force_graph")
.append("svg")
	.attr("width", width + margin.left + margin.right)
	.attr("height", height + margin.top + margin.bottom);

// Add defs and gradient section
var gradient = svg.append("defs").append("linearGradient").attr("id", "Gradient");
gradient.append("stop").attr("offset", "0%").attr("stop-color", "white");
gradient.append("stop").attr("offset", "100%").attr("stop-color", "purple");

svg = svg.append("g")
	.attr("transform", "translate(" + margin.left + "," + margin.top + ")")
	

// Create the background
svg.append("rect")
	.attr("width", width + margin.left + margin.right)
	.attr("height", height + margin.top + margin.bottom)
	.style("fill", "#feffc4")
	.style("stroke", "black")
	.style("stroke-width", 10);

var legend = svg.append("g").attr("transform", "translate (25 680)");

// Create the legend
legend.append("text")
	.attr("x", 0)
	.attr("y", 10)
	.attr("stroke", "black")
	.attr("font-size", 25)
	.text("Legend");
legend.append("rect")
	.attr("x", 0)
	.attr("y", 25)
	.attr("width", 25)
	.attr("height", 25)
	.style("fill", "#ff0101")
	.style("stroke", "black")
	.style("stroke-width", 1);
legend.append("text")
	.attr("x", 30)
	.attr("y", 41)
	.attr("stroke", "black")
	.attr("font-size", 15)
	.attr("font-family", "Times New Roman")
	.text("This character is talking about another character");
legend.append("rect")
	.attr("x", 0)
	.attr("y", 60)	
	.attr("width", 25)
	.attr("height", 25)
	.style("fill", "#0be21d")
	.style("stroke", "black")
	.style("stroke-width", 1);
legend.append("text")
	.attr("x", 30)
	.attr("y", 76)
	.attr("stroke", "black")
	.attr("font-size", 15)
	.attr("font-family", "Times New Roman")
	.text("This character is being talked about by another character");
legend.append("rect")
	.attr("x", 0)
	.attr("y", 95)	
	.attr("width", 75)
	.attr("height", 25)
	.style("fill", "url(#Gradient)")
	.style("stroke", "black")
	.style("stroke-width", 1);
legend.append("text")
	.attr("x", 80)
	.attr("y", 111)
	.attr("stroke", "black")
	.attr("font-size", 15)
	.attr("font-family", "Times New Roman")
	.text("Average length of the character's lines (6-15 words)");

// Helper functions
function computeRadius(node) {
	var size = node.size;

	if (size > 100000) {
		return 30;
	} else if (size > 70000) {
		return 24;
	} else if (size > 3000) {
		return 16;
	} else if (size > 1000) {
		return 13;
	} else {
		return 10;
	}
}

d3.csv("Webpage/character_info.csv", function(csv) {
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

	var networkJSON = {"nodes" : [], "links" : []};
	csv.forEach(function(item, index1) {
		// Add the name of the current character as a node
		networkJSON["nodes"][index1] = {"id" : index1, "name" : item["Character"], "size" : item["Total Words"]};
		// Loop through the characters common words and see if any of them contain a chracter name
		item["Character Words"].forEach(function(word, strength_index) {
			// Attempt to find index of the word in the character names
			var search_index = -1
			csv.forEach(function(entry, index2) {
				if (word.toUpperCase() === entry["Character"].toUpperCase()) {
					search_index = index2;
				}
			});

			if (search_index != -1) {
				networkJSON["links"].push({"source" : index1, "target" : search_index, "strength" : 15 - strength_index});
			}
		})
	});
	console.log(networkJSON["links"]);
	console.log(networkJSON["nodes"]);
	console.log(csv);
	
  // Initialize the links
  var link = svg
    .selectAll(".link")
    .data(networkJSON.links)
    .enter()
    .append("path")
      .style("stroke", "#aaa")
			.style("stroke-width", function(d) {return 1 + d.strength})
			.style("stroke-opacity", 0.5)
			.style("stroke-linecap", "round")
			.style("fill", "none")
			.classed("link", true);

	var colorRamp = d3.scaleLinear().domain([6, 15.2]).range(["white", "purple"]);
  // Initialize the nodes
	var node = svg
		.selectAll(".node")
		.data(networkJSON.nodes)
		.enter()
		.append("circle")
			.attr("r", function(d) {return computeRadius(d)})
			.style("fill", function(d, i) {return colorRamp(csv[d.id]["Average Line Length"])}) // d["Average Line Length"]
			.attr("stroke", "black")
			.attr("stroke-width", 1)
	.on("mouseover", function(d) {
		if (currently_dragged) { return } // Don't unlight link when an object is being dragged
		var current_node = d.id;
		var bar_graph_group = [];
		var average_postive = 0.0;
		var average_negative = 0.0;
		var postive_sum = 0;
		var negative_sum = 0;
		bar_graph_group.push({"Character" : "Average"})
		bar_graph_group.push(csv[current_node]);
		svg.selectAll(".link").data(networkJSON.links)
			.style("stroke", function(d) {
				if (d.source.id == current_node) {
					return "#ff0101"
				} else if (d.target.id == current_node) {
					return "#0be21d"
				} else {
					return "#aaa"
				}
			})
			.style("stroke-opacity", function(d) {
				if (d.source.id == current_node || d.target.id == current_node) {
					bar_graph_group.push(csv[d.target.id]); // Add to our list of nodes for bar graph
					bar_graph_group.push(csv[d.source.id]);
					average_postive += csv[d.target.id]["Positive Lines %"];
					average_postive += csv[d.source.id]["Positive Lines %"];
					average_negative += csv[d.target.id]["Negative Lines %"];
					average_negative += csv[d.source.id]["Negative Lines %"];
					postive_sum += 2;
					negative_sum += 2;
					return 0.65;
				} else {
					return 0.2;
				}
			});
		bar_graph_group[0]["Positive Lines %"] = average_postive / postive_sum;
		bar_graph_group[0]["Negative Lines %"] = average_negative / negative_sum;
		makeBarChart(bar_graph_group);
		makeWordCloud(csv[d.id]["Character Words"]);
	})
	.on("mouseout", function() {
			if (currently_dragged) { return } // Don't unlight link when an object is being dragged
			svg.selectAll(".link")
				.style("stroke", "#aaa")
				.style("stroke-opacity", 0.5);
	})
	.call(d3.drag()
		.on("start", dragstarted)
		.on("drag", dragged)
		.on("end", dragended))
	.classed("node", true);

	// Initialize the names
	var tooltip = svg.selectAll(".tooltip").data(networkJSON.nodes).enter().append("text")
		.classed("tooltip", true)
		.attr("text-anchor", "middle")
		.attr("font-family", "sans-serif")
		.attr("font-size", "11px")
		.attr("font-weight", "bold")
		.attr("fill", "black")
		.text(function (d) {
			return d.name;
		});

	// Let's list the force we wanna apply on the network
	var simulation = d3.forceSimulation(networkJSON.nodes)                 // Force algorithm is applied to data.nodes
		.force("link", d3.forceLink()                               // This force provides links between nodes
				.id(function(d) { return d.id; })                     // This provide  the id of a node
				.links(networkJSON.links)                                    // and this the list of links
		)
		.force("charge", d3.forceManyBody().strength(-400))         // This adds repulsion between nodes. Play with the -400 for the repulsion strength
		.force("center", d3.forceCenter(width / 2, height / 2))     // This force attracts nodes to the center of the svg area
		.on("tick", ticked)

  // This function is run at each iteration of the force algorithm, updating the nodes position.
	function ticked() {
		link
			.attr("d", function(d) {
				var offset = {x : Number(d.target.x) - Number(d.source.x), y : Number(d.target.y) - Number(d.source.y)};
				var magnitude = Math.sqrt(Math.pow(offset.x, 2) + Math.pow(offset.y, 2));
				if (magnitude === 0) { // Don't draw a path if we point to ourselves
					return ""
				}
				var direction = {x : offset.x / magnitude, y : offset.y / magnitude};
				var perp = {x : direction.y, y : direction.x * -1};

				var radius_distance = computeRadius(d.target) + 5;

				var startPos = {x : Number(d.source.x), y : Number(d.source.y)};
				var mid1 = {x : startPos.x + (direction.x * (magnitude*0.2)), y : startPos.y + (direction.y * (magnitude*0.2))};
				mid1 = {x : mid1.x + (perp.x * (magnitude*0.2)), y : mid1.y + (perp.y * (magnitude*0.2))};

				var endPos = {x : Number(d.target.x), y : Number(d.target.y)};
				endPos = {x : endPos.x - (direction.x * radius_distance), y : endPos.y - (direction.y * radius_distance)};
				endPos = {x : endPos.x + (perp.x * radius_distance), y : endPos.y + (perp.y * radius_distance)};
				var mid2 = {x : endPos.x - (direction.x * (magnitude*0.2)), y : endPos.y - (direction.y * (magnitude*0.2))};
				mid2 = {x : mid2.x + (perp.x * (magnitude*0.2)), y : mid2.y + (perp.y * (magnitude*0.2))};

				// Make our formatted strings for d
				var m = "M" + startPos.x.toString() + " " + startPos.y.toString() + " ";
				// var q = "Q" + midpoint.x.toString() + " " + midpoint.y.toString() + " " + endPos.x.toString() + " " + endPos.y.toString();
				var c = "C " + mid1.x.toString() + " " + mid1.y.toString() + ", " + mid2.x.toString() + " " + mid2.y.toString() + ", " + endPos.x.toString() + " " + endPos.y.toString();
				return m + c;
			});

		node
			.attr("cx", function (d) { return d.x; })
			.attr("cy", function(d) { return d.y; });
		tooltip
			.attr("x", function(d, i) {
				var circle = node.filter(function(node) { return node.name === d.name });
				return parseFloat(circle.attr("cx"));
			})
			.attr("y", function(d) {
				var circle = node.filter(function(node) { return node.name === d.name });
				return parseFloat(circle.attr("cy")) - computeRadius(d) - 5;
			})
		sin = Math.sin(itr);
		itr += 0.03;
	}

  	// UI Functions
	function dragstarted(d) {
		if (!d3.event.active) simulation.alphaTarget(0.3).restart();
		d.fx = d.x;
		d.fy = d.y;
		currently_dragged = true;
	}

	function dragged(d) {
		d.fx = d3.event.x;
		d.fy = d3.event.y;

		var xPosition = parseFloat(d3.select(this).attr("cx"));
		var yPosition = parseFloat(d3.select(this).attr("cy")) - computeRadius(d) - 5;
		d3.select("#tooltip")
			.attr("x", xPosition)
			.attr("y", yPosition)
	}

	function dragended(d) {
		if (!d3.event.active) simulation.alphaTarget(0.0001);
		d.fx = null;
		d.fy = null;
		currently_dragged = false;
	}

});

})();