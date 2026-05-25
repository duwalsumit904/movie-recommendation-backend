import express from "express";
import { authMiddleware } from "../middleware/auth";
import { searchMovies, getPopularMovies, getMovieDetails } from "../services/tmdbService";
import { analyzeMovie, getRecommendations } from "../services/geminiService";
import { PrismaClient } from "@prisma/client";
import { error } from "node:console";

const router = express.Router();

const prisma = new PrismaClient()

// SEARCH MOVIES (Public)
router.get("/search", async (req: any, res: any) => {
  try {
    const { query, page = 1 } = req.query;

    if (!query) {
      return res.status(400).json({ error: "Search query required" });
    }

    const result = await searchMovies(query, page);

    res.json({
      message: "Movies found",
      data: result,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to search movies" });
  }
});

// GET POPULAR MOVIES (Public)
router.get("/popular", async (req: any, res: any) => {
  try {
    const { page = 1 } = req.query;

    const result = await getPopularMovies(page);

    res.json({
      message: "Popular movies retrieved",
      data: result,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get popular movies" });
  }
});

// ADD TO FAVORITES (Protected)
router.post("/favorites", authMiddleware, async (req: any, res: any) => {
  try {
    const { tmdbId, title, posterUrl, description, rating } = req.body;
    const userId = req.user.userId;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Add to favorites
    const favorite = await prisma.favorite.create({
      data: {
        userId,
        tmdbId,
        title,
        posterUrl,
        description,
        rating,
      },
    });

    res.status(201).json({
      message: "Added to favorites",
      data: favorite,
    });
  } catch (error: any) {
    console.error(error);
    
    // Handle duplicate entry
    if (error.code === "P2002") {
      return res.status(400).json({ error: "Already in favorites" });
    }

    res.status(500).json({ error: "Failed to add to favorites" });
  }
});


router.get("/fav",authMiddleware,async(req: any, res: any)=>{
  try {
     console.log("🔥 /fav route HIT!"); 
         const userId = req.user.userId;
         console.log("UserId:", userId);

          const fav  = await prisma.favorite.findMany({
            where: {userId:userId}
          })

          res.json({
            message:"List of Fav movives",
            data:
              fav
            
          })
  }
  catch(error) {
    console.error("error",error.message)
    res.status(404).json({error:"not found"})
  }
})

router.get("/recommendations",authMiddleware, async (req:any,res:any)=>{
  try {


    const userId = req.user.userId;

    const fav = await prisma.favorite.findMany({
      where: {userId}
    })

    if (fav.length === 0) {
      return res.json({
        message: "No fav yet",
        data:null
      })
    }

 const formattedFavorites = fav.map(f => ({
  title: f.title,
  tmdbId: f.tmdbId,
  genres: [],
  themes: [],
  mood: ""
}));
    const recommendations = await getRecommendations(formattedFavorites)

    res.json({
      message:"recommendation based on your fav",
      data: recommendations
    })
  }

  catch(error){
    console.error(error)
    res.status(500).json({error:"Failed to get recommendations"});
  }
})

// ANALYZE MOVIE WITH AI (Protected)
router.get("/:tmdbId/analyze", authMiddleware, async (req: any, res: any) => {
  
   console.log("🔥 /other route HIT!"); 
  try {
    const { tmdbId } = req.params;
    console.log("Analyzing movie:", tmdbId);

    const movie = await getMovieDetails(parseInt(tmdbId));
    console.log("Got movie:", movie.title);

    const movieData = {
      title: movie.title,
      overview: movie.overview,
      genres: movie.genres?.map((g: any) => g.name) || [],
      releaseDate: movie.release_date,
      rating: movie.vote_average,
    };

    console.log("Movie data prepared:", movieData);

    const analysis = await analyzeMovie(movieData);
    console.log("Analysis complete:", analysis);

    res.json({
      message: "Movie analyzed successfully",
      data: {
        movieId: movie.id,
        title: movie.title,
        ...analysis,
      },
    });
  } catch (error: any) {
    console.error("❌ Analysis error:", error.message);
    console.error("Full error:", error);
    res.status(500).json({ 
      error: "Failed to analyze movie",
      details: error.message 
    });
  }
})

// GET MOVIE DETAILS (Public)
router.get("/:tmdbId", async (req: any, res: any) => {
   console.log("🔥 /tmdb route HIT!"); 
  try {
    const { tmdbId } = req.params;

    const movie = await getMovieDetails(parseInt(tmdbId));

    res.json({
      message: "Movie details retrieved",
      data: movie,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get movie details" });
  }
});

;

router.delete("/fav/:tmdbId" ,authMiddleware,async(req:any, res:any )=>{
  try {
    const tmdbId = req.params.tmdbId;
    const userId = req.user.userId;

      const del = await prisma.favorite.deleteMany({
        where:{userId:userId, id:parseInt(tmdbId)}
      })

      res.json({
        message:"delete success",
        data:del
      })
  }

  catch(error) {
    console.error("error:",error.message);
    res.status(404).json({error:"movie not found"})
  }
})



export default router;