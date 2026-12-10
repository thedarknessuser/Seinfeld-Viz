// set the dimensions and margins of the graph
var margin = {top: 10, right: 30, bottom: 30, left: 40}
var width = 1200 - margin.left - margin.right
var height = 800 - margin.top - margin.bottom;

// append the svg object to the body of the page
var svg = d3.select("#force_graph")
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
		csv[i]["Positive Lines %"] = Number(csv[i]["Positive Lines %"]);
		csv[i]["Negative Lines %"] = Number(csv[i]["Negative Lines %"]);
		csv[i]["Readability"] = Number(csv[i]["Readability"]);
		csv[i]["Character Words"] = csv[i]["Character Words"].replace("[", "").replace("]", "").split(', ');
		csv[i]["Character Words"].forEach(function(item, index, arr) {arr[index] = item.slice(1, -1)});
	}

	var networkJSON = {"nodes" : [], "links" : []};
	csv.forEach(function(item, index1) {
		// Add the name of the current character as a node
		networkJSON["nodes"][index1] = {"id" : index1, "name" : item["Character"]};
		// Loop through the characters common words and see if any of them contain a chracter name
		item["Character Words"].forEach(function(word, strength_index) {
			// Attempt to find index of the word in the character names
			var search_index = -1
			csv.forEach(function(entry, index2) {
				if (word.toUpperCase() === entry["Character"]) {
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
    .selectAll("line")
    .data(networkJSON.links)
    .enter()
    .append("line")
      .style("stroke", "#aaa")
			.style("stroke-width", function(d) {return 2 + d.strength/2})
			.style("stroke-opacity", 0.5);

  // Initialize the nodes
  var node = svg
    .selectAll("circle")
    .data(networkJSON.nodes)
    .enter()
    .append("circle")
      .attr("r", 20)
      .style("fill", "#69b3a2")
		// .append("title")
		// 	.text(function(d) {
		// 		return d.name
		// 	});
		.on("mouseover", function(d, i) {
			var xPosition = parseFloat(d3.select(this).attr("cx"));
			var yPosition = parseFloat(d3.select(this).attr("cy")) - 25;
			var current_node = d.id;
			svg.append("text")
				.attr("id", "tooltip")
				.attr("x", xPosition)
				.attr("y", yPosition)
				.attr("text-anchor", "middle")
				.attr("font-family", "sans-serif")
				.attr("font-size", "11px")
				.attr("font-weight", "bold")
				.attr("fill", "black")
				.text(d.name);
			svg
				.selectAll("line")
				.data(networkJSON.links)
					.style("stroke", function(d, i) {
						if (d.source.id == current_node) {
							return "#ff0101"
						} else if (d.target.id == current_node) {
							return "#0be21d"
						} else {
							return "#aaa"
						}
					});
		})
		.on("mouseout", function() {
			d3.select("#tooltip").remove();
			svg.selectAll("line").style("stroke", "#aaa");
		});

  // Let's list the force we wanna apply on the network
  var simulation = d3.forceSimulation(networkJSON.nodes)                 // Force algorithm is applied to data.nodes
      .force("link", d3.forceLink()                               // This force provides links between nodes
            .id(function(d) { return d.id; })                     // This provide  the id of a node
            .links(networkJSON.links)                                    // and this the list of links
      )
      .force("charge", d3.forceManyBody().strength(-400))         // This adds repulsion between nodes. Play with the -400 for the repulsion strength
      .force("center", d3.forceCenter(width / 2, height / 2))     // This force attracts nodes to the center of the svg area
      .on("end", ticked);

  // This function is run at each iteration of the force algorithm, updating the nodes position.
  function ticked() {
    link
        .attr("x1", function(d) { return d.source.x; })
        .attr("y1", function(d) { return d.source.y; })
        .attr("x2", function(d) { return d.target.x; })
        .attr("y2", function(d) { return d.target.y; });

    node
         .attr("cx", function (d) { return d.x+6; })
         .attr("cy", function(d) { return d.y-6; });
  }

});