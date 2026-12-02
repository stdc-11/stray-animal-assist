import org.springframework.stereotype.Service;

@Service
public class AdoptionService 
{

    private AdoptionApplicationRepository adoptionRepository;

    public AdoptionService(AdoptionApplicationRepository adoptionRepository) 
    {
        this.adoptionRepository = adoptionRepository;
    }

    public AdoptionApplication submitApplication(AdoptionApplication application) 
    {
        application.setStatus("PENDING");
        return adoptionRepository.save(application);
    }

    public AdoptionApplication approveApplication(Long id)
     {
        AdoptionApplication application =
                adoptionRepository.findById(id).orElseThrow();

        application.setStatus("APPROVED");

        return adoptionRepository.save(application);
    }

    public AdoptionApplication rejectApplication(Long id)
     {
        AdoptionApplication application =
                adoptionRepository.findById(id).orElseThrow();

        application.setStatus("REJECTED");

        return adoptionRepository.save(application);
    }
}
